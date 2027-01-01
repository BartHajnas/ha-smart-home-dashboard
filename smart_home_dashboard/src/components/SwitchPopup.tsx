import { Clock, Power, ToggleRight } from 'lucide-react';
import { motion } from 'motion/react';
import { SwitchState } from '../types';
import { Modal } from './Modal';
import { getSwitchAccent } from './SwitchCard';
import { RealisticSwitchIcon } from './RealisticIcons';

function formatElapsed(ms: number): string {
  const mins = Math.max(0, Math.floor((Date.now() - ms) / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return `${hrs}h ${rem}m ago`;
}

interface SwitchPopupProps {
  item: SwitchState | null;
  onClose: () => void;
  onToggle: () => void;
  onSetAutoOff: (minutes: number | null) => void;
}

const TIMER_OPTIONS: { label: string; value: number | null }[] = [
  { label: 'Off', value: null },
  { label: '15m', value: 15 },
  { label: '30m', value: 30 },
  { label: '60m', value: 60 },
];

export function SwitchPopup({ item, onClose, onToggle, onSetAutoOff }: SwitchPopupProps) {
  const accent = item ? getSwitchAccent(item.icon) : '#64748b';

  return (
    <Modal
      open={Boolean(item)}
      onClose={onClose}
      title={item?.name || 'Device'}
      subtitle={item ? `Entity: ${item.entity_id}` : undefined}
      accent={item?.isOn ? accent : '#64748b'}
      icon={<ToggleRight size={18} />}
      badge={
        item ? (
          <span className={`popup-badge ${item.isOn ? 'ok' : 'muted'}`}>
            {item.isOn ? 'Active' : 'Standby'}
          </span>
        ) : undefined
      }
    >
      {item && (
        <>
          <div
            className="switch-hero-preview"
            style={{
              background: item.isOn
                ? `radial-gradient(circle at 50% 45%, ${accent}38, rgba(15, 23, 42, 0.44) 72%)`
                : undefined,
            }}
          >
            <div
              style={{
                position: 'relative',
                width: 108,
                height: 108,
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                color: accent,
                border: item.isOn ? `1.5px solid ${accent}66` : '1px solid rgba(255,255,255,0.08)',
                background: item.isOn ? `radial-gradient(circle, ${accent}22, transparent 70%)` : 'transparent',
              }}
            >
              {item.isOn && <span className="radar-ring" aria-hidden="true" />}
              <RealisticSwitchIcon icon={item.icon} isOn={item.isOn} size={86} />
            </div>
          </div>

          <div className="kpi-grid-2">
            <div className="kpi-tile">
              <span className="kpi-label">Status</span>
              <span className="kpi-value" style={{ color: item.isOn ? accent : '#94a3b8' }}>
                {item.isOn ? 'ON' : 'OFF'}
              </span>
            </div>
            <div className="kpi-tile">
              <span className="kpi-label"><Clock size={12} color={accent} /> Last Changed</span>
              <span className="kpi-value" style={{ fontSize: '1.05rem' }}>
                {formatElapsed(item.lastChanged)}
              </span>
            </div>
          </div>

          {(item.batteryLevel !== undefined || item.batteryState !== undefined) && (
            <div className="kpi-grid-2" style={{ marginTop: 10 }}>
              <div className="kpi-tile">
                <span className="kpi-label">Battery Level</span>
                <span className="kpi-value" style={{ color: item.isCharging ? accent : '#f8fafc', fontSize: '1.05rem' }}>
                  {item.batteryLevel !== null && item.batteryLevel !== undefined ? `${item.batteryLevel}%` : '—'}
                </span>
                {item.batteryLevelEntity && <span className="control-sub">{item.batteryLevelEntity}</span>}
              </div>
              <div className="kpi-tile">
                <span className="kpi-label">Battery State</span>
                <span className="kpi-value" style={{ color: item.isCharging ? accent : '#94a3b8', fontSize: '1.05rem' }}>
                  {item.batteryState ?? '—'}
                </span>
                {item.batteryStateEntity && <span className="control-sub">{item.batteryStateEntity}</span>}
              </div>
            </div>
          )}

          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            className={`power-toggle-btn ${item.isOn ? 'is-on' : ''}`}
            onClick={onToggle}
          >
            <Power size={17} />
            {item.isOn ? `Turn Off ${item.name}` : `Turn On ${item.name}`}
          </motion.button>

          <div className="popup-section">
            <div className="popup-label-row">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Clock size={14} /> Auto-off timer
              </span>
              <span className={`popup-badge ${item.autoOffMinutes ? 'info' : 'muted'}`}>
                {item.autoOffMinutes ? `${item.autoOffMinutes} min` : 'Disabled'}
              </span>
            </div>
            {item.autoOffMinutes && (
              <div className="popup-bar-track" style={{ height: 5, marginTop: 0 }}>
                <div
                  className="popup-bar-fill"
                  style={{
                    width: `${Math.min(100, (item.autoOffMinutes / 60) * 100)}%`,
                    background: '#38bdf8',
                  }}
                />
              </div>
            )}
            <div className="segmented-glass-track">
              {TIMER_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  className={`segmented-glass-btn ${item.autoOffMinutes === opt.value ? 'active' : ''}`}
                  onClick={() => onSetAutoOff(opt.value)}
                >
                  {item.autoOffMinutes === opt.value && (
                    <motion.span
                      layoutId="switchTimerPill"
                      className="segmented-active-bg"
                      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                    />
                  )}
                  <span className="segmented-label">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}
