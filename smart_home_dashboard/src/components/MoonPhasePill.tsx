import { memo, useId } from 'react';
import { Moon, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { MoonPhaseId, MoonState } from '../types';
import { MOON_PHASE_META } from '../services/demoSimulator';
import { Modal } from './Modal';

function getLitMoonPath(phase: MoonPhaseId): string | null {
  switch (phase) {
    case 'new_moon':
      return null;
    case 'waxing_crescent':
      return 'M 24 10 A 14 14 0 0 1 24 38 A 7 14 0 0 0 24 10 Z';
    case 'first_quarter':
      return 'M 24 10 A 14 14 0 0 1 24 38 Z';
    case 'waxing_gibbous':
      return 'M 24 10 A 14 14 0 0 1 24 38 A 7 14 0 0 1 24 10 Z';
    case 'full_moon':
      return 'M 24 10 A 14 14 0 1 1 23.99 10 Z';
    case 'waning_gibbous':
      return 'M 24 10 A 14 14 0 0 0 24 38 A 7 14 0 0 0 24 10 Z';
    case 'last_quarter':
      return 'M 24 10 A 14 14 0 0 0 24 38 Z';
    case 'waning_crescent':
      return 'M 24 10 A 14 14 0 0 0 24 38 A 7 14 0 0 1 24 10 Z';
  }
}

export function RealisticMoonPhaseIcon({
  phase,
  size = 32,
}: {
  phase: MoonPhaseId;
  size?: number;
}) {
  const uid = useId().replace(/:/g, '');
  const litPath = getLitMoonPath(phase);
  const isNew = phase === 'new_moon';

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={`moonAura-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde68a" stopOpacity={isNew ? '0.16' : '0.38'} />
          <stop offset="55%" stopColor="#93c5fd" stopOpacity={isNew ? '0.06' : '0.14'} />
          <stop offset="100%" stopColor="#93c5fd" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`moonLit-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="55%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <radialGradient id={`moonDark-${uid}`} cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#090d16" />
        </radialGradient>
        <clipPath id={`moonLitClip-${uid}`}>
          {litPath ? <path d={litPath} /> : <circle cx="0" cy="0" r="0" />}
        </clipPath>
      </defs>

      {/* Soft moonlight aura (zero SVG filter for WebKit stability) */}
      <circle cx="24" cy="24" r="22" fill={`url(#moonAura-${uid})`} />

      {/* Twinkling background stars */}
      <circle cx="7.5" cy="11.5" r="1.25" fill="#fef08a" className="moon-star-1" />
      <circle cx="40.5" cy="13" r="1.05" fill="#e0f2fe" className="moon-star-2" />
      <circle cx="38.5" cy="37.5" r="1.15" fill="#fde68a" className="moon-star-3" />

      {/* Unlit lunar sphere */}
      <circle
        cx="24"
        cy="24"
        r="14"
        fill={`url(#moonDark-${uid})`}
        stroke={isNew ? 'rgba(226, 232, 240, 0.42)' : 'rgba(255, 255, 255, 0.16)'}
        strokeWidth="1.1"
      />

      {/* Illuminated lunar surface + subtle crater shading */}
      {litPath && (
        <>
          <path d={litPath} fill={`url(#moonLit-${uid})`} />
          <g clipPath={`url(#moonLitClip-${uid})`} opacity="0.24">
            <circle cx="19" cy="18" r="2.6" fill="#94a3b8" />
            <circle cx="28" cy="21" r="1.9" fill="#94a3b8" />
            <circle cx="22" cy="29" r="3.1" fill="#94a3b8" />
            <circle cx="30" cy="30" r="1.5" fill="#94a3b8" />
          </g>
        </>
      )}

      {/* Subtle glass rim highlight */}
      <circle
        cx="24"
        cy="24"
        r="14"
        stroke="rgba(255, 255, 255, 0.22)"
        strokeWidth="0.7"
        fill="none"
      />
    </svg>
  );
}

interface MoonPhasePillProps {
  moon: MoonState;
  onClick: () => void;
}

export const MoonPhasePill = memo(function MoonPhasePill({ moon, onClick }: MoonPhasePillProps) {
  return (
    <motion.button
      type="button"
      id="moon-phase-pill"
      whileTap={{ scale: 0.96 }}
      className="moon-header-pill"
      onClick={onClick}
      aria-label={`Moon phase: ${moon.label}, ${moon.illuminationPct}% illuminated`}
    >
      <span className="moon-pill-icon-wrap">
        <RealisticMoonPhaseIcon phase={moon.phase} size={30} />
      </span>
      <div className="moon-pill-text">
        <span className="moon-pill-kicker">Moon • {moon.illuminationPct}%</span>
        <span className="moon-pill-phase">{moon.label}</span>
      </div>
    </motion.button>
  );
});

interface MoonPhasePopupProps {
  open: boolean;
  onClose: () => void;
  moon: MoonState;
  demoMode: boolean;
  onSelectDemoPhase: (phase?: MoonPhaseId) => void;
}

const ALL_PHASES: MoonPhaseId[] = [
  'new_moon',
  'waxing_crescent',
  'first_quarter',
  'waxing_gibbous',
  'full_moon',
  'waning_gibbous',
  'last_quarter',
  'waning_crescent',
];

export function MoonPhasePopup({
  open,
  onClose,
  moon,
  demoMode,
  onSelectDemoPhase,
}: MoonPhasePopupProps) {
  const meta = MOON_PHASE_META[moon.phase];

  const cycleIdx = ALL_PHASES.indexOf(moon.phase);
  const cyclePct = cycleIdx >= 0 ? Math.round((cycleIdx / 8) * 100) : 50;
  const cycleDay = ((cycleIdx >= 0 ? cycleIdx : 4) * 3.69).toFixed(1);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Lunar Phase"
      subtitle={`Entity: ${moon.entityId}`}
      accent="#fde68a"
      icon={<Moon size={18} />}
      badge={<span className="popup-badge warn">{moon.illuminationPct}% lit</span>}
    >
      <div
        className="moon-popup-hero"
        style={{
          position: 'relative',
          overflow: 'hidden',
          background: 'radial-gradient(circle at 26% 50%, rgba(253, 230, 138, 0.16), rgba(9, 14, 24, 0.78) 74%)',
        }}
      >
        <div className="weather-stars-layer" aria-hidden="true" />
        <RealisticMoonPhaseIcon phase={moon.phase} size={96} />
        <div className="moon-popup-info" style={{ position: 'relative', zIndex: 1 }}>
          <span className="moon-popup-label">{moon.label}</span>
          <span className="moon-popup-stage">
            <Sparkles size={13} /> {meta.stage}
          </span>
        </div>
      </div>

      <div className="kpi-grid-2">
        <div className="kpi-tile">
          <span className="kpi-label"><Sparkles size={11} color="#fde68a" /> Illumination</span>
          <span className="kpi-value" style={{ color: '#fde68a' }}>
            {moon.illuminationPct}%
          </span>
          <div className="popup-bar-track">
            <div
              className="popup-bar-fill"
              style={{
                width: `${Math.max(4, moon.illuminationPct)}%`,
                background: 'linear-gradient(90deg, #f59e0b, #fde68a)',
              }}
            />
          </div>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label"><Moon size={11} color="#cbd5e1" /> 29.5-Day Lunar Cycle</span>
          <span className="kpi-value" style={{ fontSize: '1.05rem' }}>
            Day {cycleDay} / 29.5
          </span>
          <div className="popup-bar-track">
            <div
              className="popup-bar-fill"
              style={{
                width: `${Math.max(6, cyclePct)}%`,
                background: 'linear-gradient(90deg, #6366f1, #fde68a)',
              }}
            />
          </div>
        </div>
      </div>

      {demoMode && (
        <div className="popup-section">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span className="popup-section-label">Preview Lunar Phases (Demo)</span>
            <button
              type="button"
              className="mini-action-btn"
              onClick={() => onSelectDemoPhase()}
            >
              <Moon size={13} /> Next Phase
            </button>
          </div>
          <div className="moon-phase-grid">
            {ALL_PHASES.map((phaseId) => {
              const pMeta = MOON_PHASE_META[phaseId];
              const active = moon.phase === phaseId;
              return (
                <button
                  key={phaseId}
                  type="button"
                  className={`moon-phase-chip ${active ? 'active' : ''}`}
                  onClick={() => onSelectDemoPhase(phaseId)}
                >
                  <RealisticMoonPhaseIcon phase={phaseId} size={24} />
                  <span>{pMeta.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </Modal>
  );
}
