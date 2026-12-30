import { Droplets, Gauge, Waves, Zap } from 'lucide-react';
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

  const ringR = 46;
  const ringCirc = 2 * Math.PI * ringR;
  const ringPct = appliance
    ? appliance.hasProgressSensor
      ? appliance.progress
      : appliance.status === 'running'
        ? Math.min(100, Math.max(15, (appliance.powerW / 1800) * 100))
        : appliance.status === 'done'
          ? 100
          : 0
    : 0;
  const ringOffset = ringCirc * (1 - ringPct / 100);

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
      accent={accent}
      badge={
        appliance ? (
          <span
            className={`popup-badge ${
              appliance.status === 'running'
                ? 'info'
                : appliance.status === 'done'
                  ? 'ok'
                  : 'muted'
            }`}
          >
            {appliance.status.toUpperCase()}
          </span>
        ) : undefined
      }
    >
      {appliance && (
        <>
          <div
            className="popup-hero-card"
            style={{
              background: `radial-gradient(circle at 28% 50%, ${accent}26, rgba(15, 23, 42, 0.56) 72%)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 22,
            }}
          >
            <div style={{ position: 'relative', width: 108, height: 108, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
              <svg viewBox="0 0 108 108" width="108" height="108" style={{ position: 'absolute', inset: 0 }} aria-hidden="true">
                <circle cx="54" cy="54" r={ringR} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
                <circle
                  cx="54"
                  cy="54"
                  r={ringR}
                  fill="none"
                  stroke={accent}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                  transform="rotate(-90 54 54)"
                  style={{ transition: 'stroke-dashoffset 450ms ease, stroke 300ms ease' }}
                />
              </svg>
              <RealisticApplianceIcon icon={appliance.icon} status={appliance.status} size={66} />
            </div>

            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2.1rem', fontWeight: 700, lineHeight: 1.05 }}>
                {appliance.hasProgressSensor ? `${appliance.progress}%` : `${appliance.powerW} W`}
              </div>
              <div className="control-sub" style={{ marginTop: 4 }}>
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

          <div className="appliance-bar-track" style={{ height: 8 }}>
            <motion.div
              className={`appliance-bar-fill ${appliance.status === 'running' ? 'shimmer' : ''}`}
              animate={{ width: `${ringPct}%` }}
              transition={{ type: 'spring', stiffness: 220, damping: 28 }}
              style={{ background: accent }}
            />
          </div>

          {appliance.hasProgressSensor && (
            <div className="appliance-timeline">
              {PHASES.map((label, idx) => (
                <div
                  key={label}
                  className={`appliance-step-node ${idx <= activeStep ? 'done' : ''} ${idx === activeStep && appliance.status === 'running' ? 'current' : ''}`}
                >
                  <span className="appliance-step-dot">{idx < activeStep || appliance.status === 'done' ? '✓' : idx + 1}</span>
                  <span className="appliance-step-label">{label}</span>
                </div>
              ))}
            </div>
          )}

          <div className="kpi-grid-2">
            <div className="kpi-tile">
              <span className="kpi-label"><Zap size={12} color={accent} /> Live Power</span>
              <span className="kpi-value">{appliance.powerW} W</span>
            </div>
            {appliance.todayKwh !== null ? (
              <div className="kpi-tile">
                <span className="kpi-label"><Gauge size={12} color={accent} /> Today Energy</span>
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
  const dailyPct = Math.min(100, Math.round((water.todayLiters / 300) * 100));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Water Consumption & Leak Monitor"
      subtitle={`Entity: ${water.entityId}`}
      accent={water.leakDetected ? '#ef4444' : '#38bdf8'}
      icon={<Droplets size={18} />}
      badge={
        <span className={`popup-badge ${water.leakDetected ? 'crit' : 'ok'}`}>
          {water.leakDetected ? 'Leak Alert' : 'Dry'}
        </span>
      }
    >
      <div
        className="popup-hero-card"
        style={{
          background: water.leakDetected
            ? 'radial-gradient(circle at 30% 50%, rgba(239, 68, 68, 0.28), rgba(15, 23, 42, 0.6) 72%)'
            : 'radial-gradient(circle at 30% 50%, rgba(56, 189, 248, 0.24), rgba(15, 23, 42, 0.6) 72%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 20,
        }}
      >
        <svg
          viewBox="0 0 800 80"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="water-wave-svg"
          style={{ opacity: 0.2 }}
        >
          <path
            d="M0,44 C100,26 200,62 300,44 C350,35 375,35 400,44 C500,62 600,26 700,44 C750,53 775,53 800,44 L800,80 L0,80 Z"
            fill={water.leakDetected ? '#ef4444' : '#38bdf8'}
          />
        </svg>
        <svg
          viewBox="0 0 800 80"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="water-wave-svg slow"
          style={{ opacity: 0.14 }}
        >
          <path
            d="M0,52 C120,66 220,34 340,52 C370,56 385,56 400,52 C520,34 620,66 740,52 C770,48 785,48 800,52 L800,80 L0,80 Z"
            fill={water.leakDetected ? '#fca5a5' : '#7dd3fc'}
          />
        </svg>
        <RealisticWaterMeterIcon leakDetected={water.leakDetected} size={78} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2.15rem', fontWeight: 700, lineHeight: 1.05 }}>
            {water.todayLiters} L
          </div>
          <div className="control-sub" style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span>{water.todayM3.toFixed(3)} m³ today</span>
            {water.flowLMin !== null && (
              <span className={`popup-badge ${water.flowLMin > 0.1 ? 'info' : 'muted'}`}>
                {water.flowLMin > 0.1 ? `${water.flowLMin.toFixed(1)} L/min` : 'No Flow'}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="kpi-grid-2">
        <div className="kpi-tile">
          <span className="kpi-label"><Droplets size={12} color="#38bdf8" /> Daily Usage</span>
          <span className="kpi-value" style={{ color: '#38bdf8' }}>{water.todayLiters} L</span>
          <div className="popup-bar-track">
            <div className="popup-bar-fill" style={{ width: `${Math.max(4, dailyPct)}%`, background: '#38bdf8' }} />
          </div>
          <span className="control-sub">{dailyPct}% of 300 L benchmark</span>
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
            <span className="kpi-label"><Waves size={12} color="#38bdf8" /> Live Flow</span>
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
