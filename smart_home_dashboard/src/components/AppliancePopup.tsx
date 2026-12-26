import { motion } from 'motion/react';
import { ApplianceState, ApplianceStatus, WaterState } from '../types';
import { Modal } from './Modal';
import { getApplianceAccent } from './ApplianceCard';
import { RealisticApplianceIcon, RealisticWaterMeterIcon } from './RealisticIcons';

interface AppliancePopupProps {
  appliance: ApplianceState | null;
  onClose: () => void;
  demoMode: boolean;
  onSetDemoStatus: (status: ApplianceStatus) => void;
}

const PHASES = ['Pre-wash', 'Wash', 'Rinse', 'Spin', 'Done'];
const STATUS_OPTIONS: { id: ApplianceStatus; label: string }[] = [
  { id: 'running', label: 'Running' },
  { id: 'done', label: 'Done' },
  { id: 'standby', label: 'Standby' },
];

export function AppliancePopup({ appliance, onClose, demoMode, onSetDemoStatus }: AppliancePopupProps) {
  const accent = appliance ? getApplianceAccent(appliance) : '#64748b';
  const activeStep = !appliance
    ? -1
    : appliance.status === 'done'
      ? 4
      : appliance.status === 'standby'
        ? -1
        : appliance.progress > 80
          ? 3
          : appliance.progress > 55
            ? 2
            : appliance.progress > 20
              ? 1
              : 0;

  return (
    <Modal
      open={Boolean(appliance)}
      onClose={onClose}
      title={appliance?.name || 'Appliance'}
      subtitle={
        appliance
          ? appliance.hasProgressSensor
            ? `${appliance.program} • Current phase: ${appliance.phase}`
            : appliance.todayKwh !== null
              ? `Live power monitor • Today: ${appliance.todayKwh.toFixed(2)} kWh`
              : 'Live power monitor'
          : undefined
      }
    >
      {appliance && (
        <>
          <div
            className="switch-hero-preview"
            style={{
              background: `radial-gradient(circle at 50% 45%, ${accent}2e, rgba(15, 23, 42, 0.38) 72%)`,
              gap: 20,
            }}
          >
            <RealisticApplianceIcon icon={appliance.icon} status={appliance.status} size={78} />
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', fontWeight: 600 }}>
                {appliance.hasProgressSensor ? `${appliance.progress}%` : `${appliance.powerW} W`}
              </div>
              <div className="control-sub">
                {appliance.hasProgressSensor
                  ? appliance.status === 'running'
                    ? appliance.remainingMinutes > 0
                      ? `${appliance.remainingMinutes} min remaining`
                      : `Cycle active • ${appliance.powerW} W`
                    : appliance.status === 'done'
                      ? 'Ready to unload'
                      : 'Waiting to start'
                  : appliance.todayKwh !== null
                    ? `Today: ${appliance.todayKwh.toFixed(2)} kWh`
                    : appliance.status.toUpperCase()}
              </div>
            </div>
          </div>

          <div className="appliance-bar-track" style={{ height: 9 }}>
            <motion.div
              className={`appliance-bar-fill ${appliance.status === 'running' ? 'shimmer' : ''}`}
              animate={{ width: `${appliance.progress}%` }}
              transition={{ type: 'spring', stiffness: 220, damping: 28 }}
              style={{ background: accent }}
            />
          </div>

          {appliance.hasProgressSensor && (
            <div className="phase-steps-row">
              {PHASES.map((label, idx) => (
                <span
                  key={label}
                  className={`phase-step ${idx <= activeStep ? 'done' : ''} ${idx === activeStep && appliance.status === 'running' ? 'current' : ''}`}
                >
                  {label}
                </span>
              ))}
            </div>
          )}

          <div className="kpi-grid-2">
            <div className="kpi-tile">
              <span className="kpi-label">Live Power</span>
              <span className="kpi-value">{appliance.powerW} W</span>
            </div>
            {appliance.todayKwh !== null ? (
              <div className="kpi-tile">
                <span className="kpi-label">Today Energy</span>
                <span className="kpi-value" style={{ color: accent }}>
                  {appliance.todayKwh.toFixed(2)} kWh
                </span>
              </div>
            ) : (
              <div className="kpi-tile">
                <span className="kpi-label">Status</span>
                <span className="kpi-value" style={{ color: accent, fontSize: '1.1rem' }}>
                  {appliance.status.toUpperCase()}
                </span>
              </div>
            )}
          </div>

          {demoMode && (
            <div className="popup-section">
              <div className="popup-label-row">
                <span>Demo State</span>
                <span className="control-sub">Simulate appliance cycle</span>
              </div>
              <div className="segmented-glass-track">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`segmented-glass-btn ${appliance.status === opt.id ? 'active' : ''}`}
                    onClick={() => onSetDemoStatus(opt.id)}
                  >
                    {appliance.status === opt.id && (
                      <motion.span
                        layoutId="applianceStatusPill"
                        className="segmented-active-bg"
                        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                      />
                    )}
                    <span className="segmented-label">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </Modal>
  );
}

interface WaterPopupProps {
  open: boolean;
  onClose: () => void;
  water: WaterState;
  demoMode: boolean;
  onToggleLeakDemo: () => void;
}

export function WaterPopup({ open, onClose, water, demoMode, onToggleLeakDemo }: WaterPopupProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Water Consumption & Leak Monitor"
      subtitle={`Entity: ${water.entityId}`}
    >
      <div
        className="switch-hero-preview"
        style={{
          background: water.leakDetected
            ? 'radial-gradient(circle at 50% 45%, rgba(239, 68, 68, 0.28), rgba(15, 23, 42, 0.4) 72%)'
            : 'radial-gradient(circle at 50% 45%, rgba(56, 189, 248, 0.25), rgba(15, 23, 42, 0.4) 72%)',
          gap: 20,
        }}
      >
        <RealisticWaterMeterIcon leakDetected={water.leakDetected} size={78} />
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2.1rem', fontWeight: 600 }}>
            {water.todayLiters} L
          </div>
          <div className="control-sub">{water.todayM3.toFixed(3)} m³ used today</div>
        </div>
      </div>

      <div className="kpi-grid-2">
        <div className="kpi-tile">
          <span className="kpi-label">Daily Usage</span>
          <span className="kpi-value" style={{ color: '#38bdf8' }}>{water.todayLiters} L</span>
          <span className="control-sub">1 m³ = 1,000 L</span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label">Leak Sensor</span>
          <span className="kpi-value" style={{ color: water.leakDetected ? '#fca5a5' : '#34d399', fontSize: '1.1rem' }}>
            {water.leakDetected ? 'LEAK!' : 'DRY'}
          </span>
          <span className="control-sub">{water.leakEntity}</span>
        </div>
        {water.flowLMin !== null && (
          <div className="kpi-tile">
            <span className="kpi-label">Live Flow</span>
            <span className="kpi-value" style={{ color: '#38bdf8' }}>{water.flowLMin.toFixed(1)} L/min</span>
          </div>
        )}
        {water.monthM3 !== null && (
          <div className="kpi-tile">
            <span className="kpi-label">This Month</span>
            <span className="kpi-value">{water.monthM3.toFixed(2)} m³</span>
          </div>
        )}
      </div>

      {demoMode && (
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          className={`power-toggle-btn ${water.leakDetected ? 'is-on' : ''}`}
          onClick={onToggleLeakDemo}
        >
          {water.leakDetected ? 'Clear Demo Leak Alert' : 'Simulate Water Leak Alert'}
        </motion.button>
      )}
    </Modal>
  );
}
