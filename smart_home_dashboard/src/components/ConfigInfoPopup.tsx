import { ConnectionMode, DashboardConfig } from '../types';
import { Modal } from './Modal';

interface ConfigInfoPopupProps {
  open: boolean;
  onClose: () => void;
  config: DashboardConfig;
  connectionMode: ConnectionMode;
  demoMode: boolean;
  haConnected: boolean;
  onToggleDemoMode: () => void;
}

export function ConfigInfoPopup({
  open,
  onClose,
  config,
  connectionMode,
  demoMode,
  haConnected,
  onToggleDemoMode,
}: ConfigInfoPopupProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Connection & Entity Mapping"
      subtitle="Home Assistant Add-on Ingress configuration (v0.5.3)"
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
          <span>Active Entity Mapping (config.yaml / options.json)</span>
        </div>
        <pre className="config-code-box">
          {JSON.stringify(
            {
              person: config.person,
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
      </div>
    </Modal>
  );
}
