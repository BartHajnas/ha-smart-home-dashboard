import { memo, useCallback, useId, useRef } from 'react';
import { ArrowUpRight, Droplets, Flame, Leaf, Snowflake, Thermometer } from 'lucide-react';
import { motion } from 'motion/react';
import { HeatingState, HeatPumpMode } from '../types';
import { LiquidCard } from './LiquidCard';
import { AnimatedNumber } from './AnimatedNumber';
import { RealisticHeatPumpIcon } from './RealisticIcons';

export function getHeatPumpAccent(mode: HeatPumpMode): string {
  if (mode === 'heating') return '#f97316';
  if (mode === 'cooling') return '#38bdf8';
  if (mode === 'eco') return '#10b981';
  return '#64748b';
}

export { RealisticHeatPumpIcon as HeatPumpIcon };

const MIN_TEMP = 16;
const MAX_TEMP = 26;
const START_ANGLE = 145; // degrees (bottom-left)
const SWEEP_ANGLE = 250; // degrees clockwise to 395° (bottom-right)
const CX = 105;
const CY = 92;
const R = 70;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

interface HeatingCardProps {
  heating: HeatingState;
  onOpenDetails: () => void;
  onSetTarget: (tempC: number) => void;
}

export const HeatingCard = memo(function HeatingCard({ heating, onOpenDetails, onSetTarget }: HeatingCardProps) {
  const uid = useId().replace(/:/g, '');
  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef(false);

  const accent = getHeatPumpAccent(heating.mode);
  const ModeIcon =
    heating.mode === 'heating'
      ? Flame
      : heating.mode === 'cooling'
        ? Snowflake
        : heating.mode === 'eco'
          ? Leaf
          : Thermometer;

  const targetFraction = Math.max(0, Math.min(1, (heating.targetTempC - MIN_TEMP) / (MAX_TEMP - MIN_TEMP)));
  const indoorFraction = Math.max(0, Math.min(1, (heating.indoorTempC - MIN_TEMP) / (MAX_TEMP - MIN_TEMP)));

  const activeEndAngle = START_ANGLE + Math.max(0.02, targetFraction) * SWEEP_ANGLE;
  const knobPos = polarToCartesian(CX, CY, R, START_ANGLE + targetFraction * SWEEP_ANGLE);
  const indoorDotPos = polarToCartesian(CX, CY, R - 11, START_ANGLE + indoorFraction * SWEEP_ANGLE);

  const trackPath = describeArc(CX, CY, R, START_ANGLE, START_ANGLE + SWEEP_ANGLE);
  const activePath = describeArc(CX, CY, R, START_ANGLE, activeEndAngle);

  const updateTempFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * 210;
      const y = ((clientY - rect.top) / rect.height) * 168;
      let deg = (Math.atan2(y - CY, x - CX) * 180) / Math.PI;
      if (deg < 0) deg += 360;
      let rel = deg - START_ANGLE;
      if (rel < -40) rel += 360;
      const clamped = Math.max(0, Math.min(SWEEP_ANGLE, rel));
      const frac = clamped / SWEEP_ANGLE;
      const rawTemp = MIN_TEMP + frac * (MAX_TEMP - MIN_TEMP);
      const snapped = Math.round(rawTemp * 2) / 2;
      onSetTarget(snapped);
    },
    [onSetTarget]
  );

  // Build 25 precision bezel ticks
  const ticks = Array.from({ length: 25 }, (_, i) => {
    const f = i / 24;
    const ang = START_ANGLE + f * SWEEP_ANGLE;
    const inner = polarToCartesian(CX, CY, R + 9, ang);
    const outer = polarToCartesian(CX, CY, R + (i % 6 === 0 ? 15 : 12), ang);
    const lit = f <= targetFraction && heating.mode !== 'off';
    return { x1: inner.x, y1: inner.y, x2: outer.x, y2: outer.y, lit };
  });

  return (
    <LiquidCard
      id="heating-card"
      className="heating-card"
      delay={0.14}
      role="button"
      tabIndex={0}
      aria-label="Heat Pump details"
      onClick={onOpenDetails}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenDetails();
        }
      }}
    >
      <div
        className="heating-aura"
        style={{
          background: `radial-gradient(circle at 50% 42%, ${accent}34, transparent 62%)`,
        }}
      />

      <div className="heating-inner">
        <div className="energy-card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <RealisticHeatPumpIcon mode={heating.mode} size={36} />
            <div className="card-title-group">
              <h2 className="card-title">{heating.name}</h2>
              <p className="card-subtitle">
                {heating.powerW !== null
                  ? `Out ${heating.outdoorTempC.toFixed(1)}°C • ${heating.powerW} W`
                  : heating.dailyEnergyKwh !== null
                    ? `Out ${heating.outdoorTempC.toFixed(1)}°C • ${heating.dailyEnergyKwh + (heating.dhwDailyEnergyKwh ?? 0)} kWh today`
                    : `Out ${heating.outdoorTempC.toFixed(1)}°C`}
              </p>
            </div>
          </div>
          <div className="energy-header-right">
            <span
              className="heating-mode-pill"
              style={{
                color: accent,
                borderColor: `${accent}55`,
                background: `${accent}1e`,
              }}
            >
              <ModeIcon size={12} />
              {heating.mode.charAt(0).toUpperCase() + heating.mode.slice(1)}
            </span>
            <span className="card-expand-dot" aria-hidden="true">
              <ArrowUpRight size={14} />
            </span>
          </div>
        </div>

        {/* Draggable Circular Thermostat Dial */}
        <div className="dial-stage" onClick={(e) => e.stopPropagation()}>
          <svg
            ref={svgRef}
            viewBox="0 0 210 168"
            className="thermostat-dial-svg"
            aria-label="Draggable target temperature dial"
            onPointerDown={(e) => {
              draggingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              updateTempFromPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) return;
              updateTempFromPointer(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              draggingRef.current = false;
            }}
            onPointerCancel={() => {
              draggingRef.current = false;
            }}
          >
            <defs>
              <linearGradient id={`dialGradHeat-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ea580c" />
                <stop offset="60%" stopColor="#f97316" />
                <stop offset="100%" stopColor="#fbbf24" />
              </linearGradient>
              <linearGradient id={`dialGradCool-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
              <linearGradient id={`dialGradEco-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#059669" />
                <stop offset="100%" stopColor="#34d399" />
              </linearGradient>
            </defs>

            {/* Precision bezel tick marks */}
            {ticks.map((t, i) => (
              <line
                key={i}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke={t.lit ? accent : 'rgba(255,255,255,0.13)'}
                strokeWidth={i % 6 === 0 ? 1.8 : 1.1}
                strokeLinecap="round"
                opacity={t.lit ? 0.85 : 0.6}
              />
            ))}

            {/* Background recessed arc */}
            <path d={trackPath} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="10" strokeLinecap="round" />

            {/* Glowing active thermal arc (zero-filter layered glow for WebKit stability) */}
            {heating.mode !== 'off' && (
              <>
                <path
                  d={activePath}
                  fill="none"
                  stroke={accent}
                  strokeWidth="18"
                  strokeLinecap="round"
                  opacity="0.22"
                />
                <path
                  d={activePath}
                  fill="none"
                  stroke={
                    heating.mode === 'cooling'
                      ? `url(#dialGradCool-${uid})`
                      : heating.mode === 'eco'
                        ? `url(#dialGradEco-${uid})`
                        : `url(#dialGradHeat-${uid})`
                  }
                  strokeWidth="10"
                  strokeLinecap="round"
                />
              </>
            )}

            {/* Current indoor temperature indicator dot */}
            <circle cx={indoorDotPos.x} cy={indoorDotPos.y} r="3" fill="#ffffff" opacity="0.85" />

            {/* Tactile glowing thumb handle */}
            <circle cx={knobPos.x} cy={knobPos.y} r="10" fill={accent} opacity="0.32" />
            <circle cx={knobPos.x} cy={knobPos.y} r="6.5" fill="#ffffff" stroke={accent} strokeWidth="2.5" />
          </svg>

          {/* Center crisp numeric readout */}
          <div className="dial-center-readout" onClick={onOpenDetails}>
            <span className="dial-indoor-num">
              <AnimatedNumber value={heating.indoorTempC} decimals={1} suffix="°" />
            </span>
            <span className="dial-target-pill">
              SET <AnimatedNumber value={heating.targetTempC} decimals={1} suffix="°C" />
            </span>
          </div>

          {/* Flanking precision tap buttons */}
          <div className="dial-steppers">
            <motion.button
              type="button"
              whileTap={{ scale: 0.88 }}
              className="stepper-btn dial-step-btn"
              aria-label="Decrease heat pump target"
              onClick={() => onSetTarget(heating.targetTempC - 0.5)}
            >
              −
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.88 }}
              className="stepper-btn dial-step-btn"
              aria-label="Increase heat pump target"
              onClick={() => onSetTarget(heating.targetTempC + 0.5)}
            >
              +
            </motion.button>
          </div>
        </div>

        <div className="heating-footer-stats">
          {heating.cop !== null ? (
            <div className="mini-stat">
              <span className="mini-stat-label">COP</span>
              <span className="mini-stat-value" style={{ color: '#34d399' }}>
                <AnimatedNumber value={heating.cop} decimals={1} />
              </span>
            </div>
          ) : heating.dailyEnergyKwh !== null ? (
            <div className="mini-stat">
              <span className="mini-stat-label">Today</span>
              <span className="mini-stat-value" style={{ color: '#34d399' }}>
                {heating.dailyEnergyKwh + (heating.dhwDailyEnergyKwh ?? 0)} kWh
              </span>
            </div>
          ) : (
            <div className="mini-stat">
              <span className="mini-stat-label">Mode</span>
              <span className="mini-stat-value" style={{ color: accent }}>
                {heating.mode.toUpperCase()}
              </span>
            </div>
          )}
          <div className="mini-stat">
            <span className="mini-stat-label">
              {heating.supplyTempC !== null && heating.returnTempC !== null ? 'Flow / Ret' : 'Leaving'}
            </span>
            <span className="mini-stat-value">
              {heating.supplyTempC !== null && heating.returnTempC !== null
                ? `${heating.supplyTempC.toFixed(0)}° / ${heating.returnTempC.toFixed(0)}°`
                : heating.supplyTempC !== null
                  ? `${heating.supplyTempC.toFixed(0)}°C`
                  : '—'}
            </span>
          </div>
          <div className="mini-stat">
            <span className="mini-stat-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              <Droplets size={10} /> DHW
            </span>
            <span className="mini-stat-value" style={{ color: heating.dhwBoost ? '#fb923c' : '#f8fafc' }}>
              {heating.dhwTempC !== null ? `${heating.dhwTempC.toFixed(0)}°C` : '—'}
            </span>
          </div>
        </div>
      </div>
    </LiquidCard>
  );
});
