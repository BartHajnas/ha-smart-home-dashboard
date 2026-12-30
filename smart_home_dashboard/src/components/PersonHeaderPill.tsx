import { useId } from 'react';
import { Home, MapPin, Smartphone, User, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { PersonState } from '../types';
import { Modal } from './Modal';
import { AnimatedNumber } from './AnimatedNumber';

function MiniIPhoneBatterySvg({
  level,
  isCharging,
  size = 24,
}: {
  level: number;
  isCharging: boolean;
  size?: number;
}) {
  const uid = useId().replace(/:/g, '');
  const clamped = Math.max(0, Math.min(100, level));
  const fillColor = isCharging
    ? '#34d399'
    : clamped <= 20
      ? '#ef4444'
      : clamped <= 40
        ? '#f59e0b'
        : '#34d399';
  const fillWidth = Math.max(1.5, (clamped / 100) * 18);

  return (
    <svg width={size} height={Math.round(size * 0.56)} viewBox="0 0 28 16" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`batFill-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={fillColor} stopOpacity="0.85" />
          <stop offset="100%" stopColor={fillColor} stopOpacity="1" />
        </linearGradient>
      </defs>
      {/* Outer metallic iPhone battery body */}
      <rect
        x="1"
        y="1.5"
        width="22"
        height="13"
        rx="3.5"
        fill="rgba(8, 12, 20, 0.75)"
        stroke={isCharging ? 'rgba(52, 211, 153, 0.7)' : 'rgba(255, 255, 255, 0.35)'}
        strokeWidth="1.2"
      />
      {/* Battery cap */}
      <rect x="24" y="5" width="2.6" height="6" rx="1.2" fill="rgba(255, 255, 255, 0.42)" />
      {/* Charge level fill */}
      <rect
        x="3"
        y="3.5"
        width={fillWidth}
        height="9"
        rx="2"
        fill={`url(#batFill-${uid})`}
        style={{ transition: 'width 380ms cubic-bezier(0.22, 1, 0.36, 1)' }}
      />
      {/* Glowing charging lightning bolt */}
      {isCharging && (
        <path
          d="M13 3.2 L9.5 8.3 H12 L11 12.8 L14.8 7.5 H12.3 Z"
          fill="#ffffff"
          className="anim-soft-pulse"
        />
      )}
    </svg>
  );
}

interface PersonHeaderPillProps {
  person: PersonState;
  onClick: () => void;
}

export function PersonHeaderPill({ person, onClick }: PersonHeaderPillProps) {
  return (
    <motion.button
      type="button"
      id="person-status-pill"
      whileTap={{ scale: 0.96 }}
      className={`person-header-pill ${person.isHome ? 'is-home' : 'is-away'}`}
      onClick={onClick}
      aria-label={`${person.name} is ${person.location}, iPhone battery ${person.batteryLevel}% ${person.batteryState}`}
    >
      <div className="person-presence-part">
        <span className="person-avatar-circle">
          <User size={13} />
          <span className={`person-presence-dot ${person.isHome ? 'home' : 'away'}`} />
        </span>
        <div className="person-text-stack">
          <span className="person-name">{person.name}</span>
          <span className={`person-loc ${person.isHome ? 'home' : 'away'}`}>{person.location}</span>
        </div>
      </div>

      <span className="person-pill-divider" aria-hidden="true" />

      <div className="person-phone-part">
        <Smartphone size={13} className="person-phone-icon" />
        <MiniIPhoneBatterySvg level={person.batteryLevel} isCharging={person.isCharging} size={25} />
        <div className="person-battery-stack">
          <span className="person-battery-pct">
            <AnimatedNumber value={person.batteryLevel} suffix="%" />
          </span>
          <span className={`person-battery-state ${person.isCharging ? 'charging' : ''}`}>
            {person.isCharging ? 'Charging' : person.batteryState}
          </span>
        </div>
      </div>
    </motion.button>
  );
}

interface PersonPopupProps {
  open: boolean;
  onClose: () => void;
  person: PersonState;
  demoMode: boolean;
  onToggleDemoHome: () => void;
  onToggleDemoCharging: () => void;
}

export function PersonPopup({
  open,
  onClose,
  person,
  demoMode,
  onToggleDemoHome,
  onToggleDemoCharging,
}: PersonPopupProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={person.name}
      subtitle={`${person.personEntity} • iPhone Telemetry`}
      accent={person.isHome ? '#10b981' : '#f59e0b'}
      icon={person.isHome ? <Home size={18} /> : <MapPin size={18} />}
      badge={
        <span className={`popup-badge ${person.isHome ? 'ok' : 'warn'}`}>
          {person.isHome ? 'Home' : 'Away'}
        </span>
      }
    >
      <div
        className="switch-hero-preview"
        style={{
          background: person.isHome
            ? 'radial-gradient(circle at 28% 50%, rgba(16, 185, 129, 0.24), rgba(15, 23, 42, 0.56) 72%)'
            : 'radial-gradient(circle at 28% 50%, rgba(245, 158, 11, 0.22), rgba(15, 23, 42, 0.56) 72%)',
          gap: 18,
        }}
      >
        <div style={{ position: 'relative', display: 'grid', placeItems: 'center', color: person.isHome ? '#34d399' : '#fbbf24' }}>
          <span className="radar-ring" aria-hidden="true" />
          <div className={`person-popup-avatar ${person.isHome ? 'home' : 'away'}`}>
            {person.isHome ? <Home size={28} /> : <MapPin size={28} />}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#ffffff' }}>
            {person.location}
          </div>
          <div className="control-sub" style={{ marginTop: 2 }}>
            iPhone: {person.batteryLevel}% • {person.batteryState}
          </div>
        </div>
      </div>

      <div className="kpi-grid-2">
        <div className="kpi-tile">
          <span className="kpi-label"><MapPin size={11} color={person.isHome ? '#34d399' : '#fbbf24'} /> Presence</span>
          <span className="kpi-value" style={{ color: person.isHome ? '#34d399' : '#fbbf24', fontSize: '1.1rem' }}>
            {person.location}
          </span>
          <span className="control-sub">{person.personEntity}</span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label"><Zap size={11} color={person.isCharging ? '#34d399' : '#94a3b8'} /> iPhone Battery</span>
          <span className="kpi-value" style={{ color: person.isCharging ? '#34d399' : '#f8fafc', fontSize: '1.1rem' }}>
            {person.batteryLevel}% {person.isCharging ? '⚡' : ''}
          </span>
          <div className="popup-bar-track">
            <div
              className="popup-bar-fill"
              style={{
                width: `${Math.max(5, Math.min(100, person.batteryLevel))}%`,
                background: person.batteryLevel <= 20 ? '#ef4444' : person.isCharging ? '#10b981' : '#38bdf8',
              }}
            />
          </div>
          <span className="control-sub">{person.batteryState}</span>
        </div>
      </div>

      <details className="popup-details-drawer">
        <summary>Mapped Entities (3)</summary>
        <div className="config-code-box" style={{ maxHeight: 110 }}>
          {`${person.personEntity}\n${person.batteryLevelEntity}\n${person.batteryStateEntity}`}
        </div>
      </details>

      {demoMode && (
        <div className="kpi-grid-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            className={`pill-btn ${person.isHome ? 'active' : ''}`}
            onClick={onToggleDemoHome}
          >
            {person.isHome ? 'Set Away (Demo)' : 'Set Home (Demo)'}
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            className={`pill-btn ${person.isCharging ? 'active' : ''}`}
            onClick={onToggleDemoCharging}
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}
          >
            <Zap size={13} />
            {person.isCharging ? 'Unplug iPhone' : 'Charge iPhone'}
          </motion.button>
        </div>
      )}
    </Modal>
  );
}
