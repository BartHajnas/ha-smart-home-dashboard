import { Sliders } from 'lucide-react';
import { ConnectionMode, DashboardConfig, SunState } from '../types';
import { Modal } from './Modal';

type SunPreviewMode = 'auto' | 'dawn' | 'noon' | 'golden' | 'dusk' | 'night';

interface ConfigInfoPopupProps {
  open: boolean;
  onClose: () => void;
  config: DashboardConfig;
  connectionMode: ConnectionMode;
  demoMode: boolean;
  haConnected: boolean;
  onToggleDemoMode: () => void;
  nightDimEnabled: boolean;
  motionSleepEnabled: boolean;
  onToggleNightDim: () => void;
  onToggleMotionSleep: () => void;
  onTestNightDim: () => void;
  onTestSleep: () => void;
  sun: SunState;
  sunPreviewOverride: SunPreviewMode;
  onSelectSunPreview: (mode: SunPreviewMode) => void;
}

const SUN_PREVIEW_OPTIONS: Array<{ id: SunPreviewMode; label: string; swatch: string }> = [
  { id: 'auto', label: 'Auto', swatch: 'linear-gradient(135deg, #38bdf8, #f59e0b)' },
  { id: 'dawn', label: 'Dawn', swatch: '#fdba74' },
  { id: 'noon', label: 'Noon', swatch: '#60a5fa' },
  { id: 'golden', label: 'Golden', swatch: '#fb923c' },
  { id: 'dusk', label: 'Dusk', swatch: '#c084fc' },
  { id: 'night', label: 'Night', swatch: '#1e3a8a' },
];

export function ConfigInfoPopup({
  open,
  onClose,
  config,
  connectionMode,
  demoMode,
  haConnected,
  onToggleDemoMode,
  nightDimEnabled,
  motionSleepEnabled,
  onToggleNightDim,
  onToggleMotionSleep,
  onTestNightDim,
  onTestSleep,
  sun,
  sunPreviewOverride,
  onSelectSunPreview,
}: ConfigInfoPopupProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Connection & Entity Mapping"
      subtitle="Home Assistant Add-on Ingress configuration (v0.5.10)"
      accent="#38bdf8"
      icon={<Sliders size={18} />}
      badge={
        <span className={`popup-badge ${haConnected && !demoMode ? 'ok' : 'warn'}`}>
          {haConnected && !demoMode ? 'Live HA' : 'Demo'}
        </span>
      }
      wide
    >
      <div className="kpi-grid-2">
        <div className="kpi-tile">
          <span className="kpi-label">Backend Mode</span>
          <span className="kpi-value" style={{ fontSize: '1.05rem' }}>
            {connectionMode === 'supervisor'
              ? 'HA Supervisor'
              : connectionMode === 'external'
                ? 'External HA API'
                : 'Standalone Demo'}
          </span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label">Live WebSocket</span>
          <span
            className="kpi-value"
            style={{
              fontSize: '1.05rem',
              color: haConnected ? '#34d399' : '#fbbf24',
            }}
          >
            {haConnected ? 'Connected' : demoMode ? 'Demo Active' : 'Disconnected'}
          </span>
        </div>
      </div>

      <button
        type="button"
        className={`power-toggle-btn ${!demoMode && haConnected ? 'is-on' : ''}`}
        onClick={onToggleDemoMode}
        disabled={connectionMode === 'demo'}
        style={connectionMode === 'demo' ? { opacity: 0.65, cursor: 'not-allowed' } : undefined}
      >
        {connectionMode === 'demo'
          ? 'Demo Mode Locked (No HA Token Configured)'
          : demoMode
            ? 'Switch to Live Home Assistant Data'
            : 'Switch to Demo Simulator'}
      </button>

      <div className="popup-section">
        <div className="popup-label-row">
          <span>Solar Sky Atmosphere</span>
          <span className="popup-hint">
            {sun.phaseLabel} • {sun.elevation.toFixed(1)}° elev • {Math.round(sun.azimuth)}° az
          </span>
        </div>
        <div className="sun-preview-grid">
          {SUN_PREVIEW_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              id={`sun-preview-${opt.id}`}
              className={`mini-action-btn ${sunPreviewOverride === opt.id ? 'is-active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              onClick={() => onSelectSunPreview(opt.id)}
            >
              <span className="sky-dot" style={{ background: opt.swatch }} />
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="popup-section">
        <div className="popup-label-row">
          <span>Wall-Tablet Kiosk &amp; Screen</span>
          <span className="popup-hint">
            Sleep: {Math.round((config.kiosk?.motion_sleep_seconds ?? 120) / 60)}m • Popup: {config.kiosk?.popup_idle_seconds ?? 45}s
          </span>
        </div>
        <div className="kiosk-controls-grid">
          <button
            type="button"
            className={`mini-action-btn ${nightDimEnabled ? 'is-active' : ''}`}
            onClick={onToggleNightDim}
          >
            Night Dimmer: {nightDimEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            className={`mini-action-btn ${motionSleepEnabled ? 'is-active' : ''}`}
            onClick={onToggleMotionSleep}
          >
            PIR Motion Sleep: {motionSleepEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            id="test-night-dim-btn"
            className="mini-action-btn"
            onClick={onTestNightDim}
          >
            Preview Night Dim
          </button>
          <button
            type="button"
            id="test-sleep-screen-btn"
            className="mini-action-btn"
            onClick={onTestSleep}
          >
            Test Black Sleep
          </button>
        </div>
      </div>

      <details className="popup-details-drawer">
        <summary>Active Entity Mapping (config.yaml / options.json)</summary>
        <pre className="config-code-box">
          {JSON.stringify(
            {
              person: config.person,
              moon: config.moon,
              weather: config.weather,
              sun: config.sun,
              kiosk: config.kiosk,
              energy: config.energy,
              security: config.security,
              heating: config.heating,
              appliances: config.appliances,
              water: config.water,
              lights: config.lights.map((l) => ({ name: l.name, entity_id: l.entity_id, sub_lights: l.sub_lights })),
              switches: config.switches.map((s) => ({ name: s.name, entity_id: s.entity_id })),
              tesla: config.tesla,
            },
            null,
            2
          )}
        </pre>
      </details>
    </Modal>
  );
}
