import http from 'http';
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

  if (fs.existsSync(HA_OPTIONS_PATH)) {
    try {
      const optionsRaw = fs.readFileSync(HA_OPTIONS_PATH, 'utf-8');
      const optionsConfig = JSON.parse(optionsRaw);
      return deepMerge(defaultConfig, optionsConfig);
    } catch (err) {
      console.error('[config] Failed to parse /data/options.json, falling back to default:', err.message);
    }
  }

  return defaultConfig;
}

function getConnectionInfo() {
  if (process.env.SUPERVISOR_TOKEN) {
    return {
      mode: 'supervisor',
      wsUrl: 'ws://supervisor/core/websocket',
      token: process.env.SUPERVISOR_TOKEN,
    };
  }
  if (process.env.HA_URL && process.env.HA_TOKEN) {
    const base = process.env.HA_URL.replace(/\/+$/, '');
    const wsUrl = base.replace(/^http/i, 'ws') + '/api/websocket';
    return {
      mode: 'external',
      wsUrl,
      token: process.env.HA_TOKEN,
    };
  }
  return {
    mode: 'demo',
    wsUrl: null,
    token: null,
  };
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
