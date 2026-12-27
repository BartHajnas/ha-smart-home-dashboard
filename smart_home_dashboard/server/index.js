import http from 'http';
import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import WebSocket, { WebSocketServer } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DEFAULT_CONFIG_PATH = path.join(ROOT_DIR, 'default-config.json');
const HA_OPTIONS_PATH = '/data/options.json';
const PORT = Number(process.env.PORT || 8099);

function deepMerge(base, override) {
  if (!override || typeof override !== 'object' || Array.isArray(override)) {
    return override !== undefined ? override : base;
  }
  const result = { ...base };
  for (const key of Object.keys(override)) {
    const baseVal = base[key];
    const overVal = override[key];
    if (
      overVal !== null &&
      typeof overVal === 'object' &&
      !Array.isArray(overVal) &&
      baseVal !== null &&
      typeof baseVal === 'object' &&
      !Array.isArray(baseVal)
    ) {
      result[key] = deepMerge(baseVal, overVal);
    } else if (overVal !== undefined) {
      result[key] = overVal;
    }
  }
  return result;
}

function loadConfig() {
  const defaultRaw = fs.readFileSync(DEFAULT_CONFIG_PATH, 'utf-8');
  const defaultConfig = JSON.parse(defaultRaw);
  let merged = defaultConfig;

  if (fs.existsSync(HA_OPTIONS_PATH)) {
    try {
      const optionsRaw = fs.readFileSync(HA_OPTIONS_PATH, 'utf-8');
      const optionsConfig = JSON.parse(optionsRaw);
      merged = deepMerge(defaultConfig, optionsConfig);
    } catch (err) {
      console.error('[config] Failed to parse /data/options.json, falling back to default:', err.message);
    }
  }

  if (process.env.DEMO_MODE === 'true') {
    merged = { ...merged, demo_mode: true };
  } else if (process.env.DEMO_MODE === 'false') {
    merged = { ...merged, demo_mode: false };
  }

  return merged;
}

function getConnectionInfo() {
  if (process.env.SUPERVISOR_TOKEN) {
    return {
      mode: 'supervisor',
      httpBase: 'http://supervisor/core',
      wsUrl: 'ws://supervisor/core/websocket',
      token: process.env.SUPERVISOR_TOKEN,
    };
  }
  if (process.env.HA_URL && process.env.HA_TOKEN) {
    const base = process.env.HA_URL.replace(/\/+$/, '');
    const wsUrl = base.replace(/^http/i, 'ws') + '/api/websocket';
    return {
      mode: 'external',
      httpBase: base,
      wsUrl,
      token: process.env.HA_TOKEN,
    };
  }
  return {
    mode: 'demo',
    httpBase: null,
    wsUrl: null,
    token: null,
  };
}

function buildHaApiUrl(httpBase, apiPath) {
  const normalizedBase = String(httpBase || '').replace(/\/+$/, '');
  const normalizedPath = String(apiPath || '').startsWith('/') ? apiPath : `/${apiPath}`;
  return new URL(`${normalizedBase}${normalizedPath}`);
}

const app = express();
app.disable('x-powered-by');

app.get('/api/health', (_req, res) => {
  const { mode } = getConnectionInfo();
  res.json({ status: 'ok', mode });
});

app.get('/api/config', (_req, res) => {
  try {
    const config = loadConfig();
    const { mode } = getConnectionInfo();
    res.json({
      config,
      connectionMode: mode,
    });
  } catch (err) {
    console.error('[api/config] Error loading config:', err);
    res.status(500).json({ error: 'Failed to load dashboard configuration' });
  }
});

app.get('/api/camera/:entityId', (req, res) => {
  const entityId = String(req.params.entityId || '');
  if (!/^camera\.[a-z0-9_]+$/i.test(entityId)) {
    res.status(400).json({ error: 'Invalid camera entity ID' });
    return;
  }

  let config;
  try {
    config = loadConfig();
  } catch (err) {
    console.error('[api/camera] Error loading config:', err.message);
    res.status(500).json({ error: 'Failed to load dashboard configuration' });
    return;
  }

  const allowed = Array.isArray(config.security?.cameras)
    ? config.security.cameras.some((c) => c && c.entity_id === entityId)
    : false;
  if (!allowed) {
    res.status(403).json({ error: 'Camera entity is not configured' });
    return;
  }

  const conn = getConnectionInfo();
  if (conn.mode === 'demo' || !conn.httpBase || !conn.token) {
    res.status(404).json({ error: 'Camera proxy unavailable in demo mode' });
    return;
  }

  let targetUrl;
  try {
    targetUrl = buildHaApiUrl(conn.httpBase, `/api/camera_proxy/${encodeURIComponent(entityId)}`);
  } catch {
    res.status(500).json({ error: 'Invalid HA base URL' });
    return;
  }

  const transport = targetUrl.protocol === 'https:' ? https : http;
  const upstreamReq = transport.get(
    targetUrl,
    {
      headers: {
        Authorization: `Bearer ${conn.token}`,
      },
      timeout: 15000,
    },
    (upstreamRes) => {
      if (upstreamRes.statusCode !== 200) {
        const status = upstreamRes.statusCode || 502;
        console.warn(`[api/camera] Upstream returned HTTP ${status} for ${entityId} (${targetUrl.href})`);
        upstreamRes.resume();
        if (!res.headersSent) {
          res.status(502).json({ error: 'Camera upstream error', status });
        }
        return;
      }
      res.setHeader('Content-Type', upstreamRes.headers['content-type'] || 'image/jpeg');
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      upstreamRes.pipe(res);
    }
  );

  upstreamReq.on('timeout', () => {
    upstreamReq.destroy(new Error('Upstream camera request timed out'));
  });

  upstreamReq.on('error', (err) => {
    console.error(`[api/camera] Proxy failed for ${entityId}:`, err.message);
    if (!res.headersSent) {
      res.status(502).json({ error: 'Camera proxy request failed' });
    }
  });

  req.on('close', () => {
    if (!upstreamReq.destroyed && !res.writableEnded) {
      upstreamReq.destroy();
    }
  });
});

app.get('/api/camera_stream/:entityId', (req, res) => {
  const entityId = String(req.params.entityId || '');
  if (!/^camera\.[a-z0-9_]+$/i.test(entityId)) {
    res.status(400).json({ error: 'Invalid camera entity ID' });
    return;
  }

  let config;
  try {
    config = loadConfig();
  } catch (err) {
    console.error('[api/camera_stream] Error loading config:', err.message);
    res.status(500).json({ error: 'Failed to load dashboard configuration' });
    return;
  }

  const allowed = Array.isArray(config.security?.cameras)
    ? config.security.cameras.some((c) => c && c.entity_id === entityId)
    : false;
  if (!allowed) {
    res.status(403).json({ error: 'Camera entity is not configured' });
    return;
  }

  const conn = getConnectionInfo();
  if (conn.mode === 'demo' || !conn.httpBase || !conn.token) {
    res.status(404).json({ error: 'Camera stream unavailable in demo mode' });
    return;
  }

  let targetUrl;
  try {
    targetUrl = buildHaApiUrl(conn.httpBase, `/api/camera_proxy_stream/${encodeURIComponent(entityId)}`);
  } catch {
    res.status(500).json({ error: 'Invalid HA base URL' });
    return;
  }

  const transport = targetUrl.protocol === 'https:' ? https : http;
  const upstreamReq = transport.get(
    targetUrl,
    {
      headers: {
        Authorization: `Bearer ${conn.token}`,
      },
    },
    (upstreamRes) => {
      if (upstreamRes.statusCode !== 200) {
        const status = upstreamRes.statusCode || 502;
        console.warn(`[api/camera_stream] Upstream returned HTTP ${status} for ${entityId}`);
        upstreamRes.resume();
        if (!res.headersSent) {
          res.status(502).json({ error: 'Camera stream upstream error', status });
        }
        return;
      }
      res.setHeader(
        'Content-Type',
        upstreamRes.headers['content-type'] || 'multipart/x-mixed-replace; boundary=frame'
      );
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.setHeader('X-Accel-Buffering', 'no');
      upstreamRes.pipe(res);
    }
  );

  upstreamReq.on('error', (err) => {
    console.error(`[api/camera_stream] Stream failed for ${entityId}:`, err.message);
    if (!res.headersSent) {
      res.status(502).json({ error: 'Camera stream request failed' });
    } else if (!res.writableEnded) {
      res.end();
    }
  });

  req.on('close', () => {
    if (!upstreamReq.destroyed) {
      upstreamReq.destroy();
    }
  });
});

// Serve static assets built by Vite (works cleanly behind HA Ingress subpaths)
app.use(express.static(DIST_DIR, { index: false }));

app.get('*', (_req, res) => {
  const indexPath = path.join(DIST_DIR, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(503).send('Dashboard build not found. Run "npm run build" first.');
  }
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/api/ws' });

wss.on('connection', (clientWs) => {
  const conn = getConnectionInfo();

  if (conn.mode === 'demo' || !conn.wsUrl || !conn.token) {
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ type: 'demo_mode', reason: 'no_ha_credentials' }));
    }
    clientWs.on('message', () => {
      // Idle in demo mode
    });
    return;
  }

  let upstreamWs = null;
  let authed = false;
  const pendingQueue = [];

  try {
    upstreamWs = new WebSocket(conn.wsUrl);
  } catch (err) {
    console.error('[ws] Failed to connect to upstream HA:', err.message);
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ type: 'demo_mode', reason: 'upstream_connect_error' }));
    }
    return;
  }

  upstreamWs.on('message', (data) => {
    let msg;
    try {
      msg = JSON.parse(data.toString());
    } catch {
      return;
    }

    if (msg.type === 'auth_required') {
      upstreamWs.send(
        JSON.stringify({
          type: 'auth',
          access_token: conn.token,
        })
      );
      return;
    }

    if (msg.type === 'auth_ok') {
      authed = true;
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ type: 'ha_ready', ha_version: msg.ha_version || '' }));
      }
      while (pendingQueue.length > 0 && upstreamWs.readyState === WebSocket.OPEN) {
        upstreamWs.send(pendingQueue.shift());
      }
      return;
    }

    if (msg.type === 'auth_invalid') {
      console.error('[ws] Home Assistant rejected auth token');
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ type: 'ha_error', message: 'Home Assistant authentication failed' }));
      }
      upstreamWs.close();
      return;
    }

    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(data.toString());
    }
  });

  upstreamWs.on('error', (err) => {
    console.error('[ws] Upstream HA error:', err.message);
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ type: 'ha_error', message: 'Upstream HA connection error' }));
    }
  });

  upstreamWs.on('close', () => {
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ type: 'ha_disconnected' }));
    }
  });

  clientWs.on('message', (data) => {
    const payload = data.toString();
    if (upstreamWs && upstreamWs.readyState === WebSocket.OPEN && authed) {
      upstreamWs.send(payload);
    } else if (upstreamWs && upstreamWs.readyState !== WebSocket.CLOSED) {
      pendingQueue.push(payload);
    }
  });

  clientWs.on('close', () => {
    if (upstreamWs && upstreamWs.readyState !== WebSocket.CLOSED) {
      upstreamWs.close();
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  const { mode } = getConnectionInfo();
  console.log(`[Smart Home Dashboard] Listening on http://0.0.0.0:${PORT} (mode: ${mode})`);
});
