import { memo, useEffect, useId, useRef, useState } from 'react';
import { ArrowUpRight, Thermometer } from 'lucide-react';
import { motion } from 'motion/react';
import { EnergyState } from '../types';
import { LiquidCard } from './LiquidCard';
import { AnimatedNumber } from './AnimatedNumber';
import {
  RealisticEcoFlowIcon,
  RealisticGridTowerIcon,
  RealisticSmartHouseIcon,
  RealisticSolarPvIcon,
} from './RealisticIcons';
import { computeEnergyFlows, FLOW_THRESHOLD_W } from '../utils/energyFlow';

export function formatPower(watts: number): string {
  const abs = Math.abs(watts);
  if (abs >= 1000) {
    return `${(abs / 1000).toFixed(2)} kW`;
  }
  return `${Math.round(abs)} W`;
}

function PowerValue({ watts, className }: { watts: number; className?: string }) {
  const target = Math.abs(watts);
  const [displayW, setDisplayW] = useState(target);
  const fromRef = useRef(target);

  useEffect(() => {
    const startVal = fromRef.current;
    if (Math.abs(target - startVal) < 1) {
      setDisplayW(target);
      return;
    }
    const startTime = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / 380);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = startVal + (target - startVal) * eased;
      fromRef.current = next;
      setDisplayW(next);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        fromRef.current = target;
        setDisplayW(target);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return <span className={className}>{formatPower(displayW)}</span>;
}

/**
 * Continuous logarithmic power-to-speed mapping for fiber-optic comet streams:
 * ~40W -> 4.1s gentle luminous drift
 * ~500W -> 2.55s steady stream
 * ~1500W -> 1.7s brisk surge
 * ~3500W -> 1.12s high-energy flow
 * ~6000W+ -> 0.78s peak solar/grid flow
 */
function calcFlowMetrics(watts: number) {
  const abs = Math.abs(watts);
  const clamped = Math.max(40, Math.min(6500, abs));
  const norm = Math.log10(clamped / 40) / Math.log10(6500 / 40); // 0..1
  const dur = Number((4.1 - norm * 3.32).toFixed(2));
  const coreWidth = Number((1.4 + norm * 1.1).toFixed(2));
  const glowWidth = Number((6.5 + norm * 6.5).toFixed(2));
  const glowOpacity = Number((0.18 + norm * 0.28).toFixed(2));
  const cometCount = abs >= 2200 ? 3 : abs >= 500 ? 2 : 1;
  const tailLen = Number((20 + norm * 20).toFixed(1));
  const tipRadius = Number((2.1 + norm * 1.15).toFixed(2));
  return { dur, coreWidth, glowWidth, glowOpacity, cometCount, tailLen, tipRadius };
}

interface FiberCometConduitProps {
  d: string;
  color: string;
  glowColor: string;
  watts: number;
  active: boolean;
  filterId: string;
  gradId: string;
}

function FiberCometConduit({
  d,
  color,
  glowColor,
  watts,
  active,
  filterId,
  gradId,
}: FiberCometConduitProps) {
  if (!active || Math.abs(watts) < 25) {
    return (
      <path
        d={d}
        stroke="rgba(255, 255, 255, 0.11)"
        strokeWidth="1.15"
        strokeDasharray="2 7"
        strokeLinecap="round"
        fill="none"
      />
    );
  }

  const { dur, coreWidth, glowWidth, glowOpacity, cometCount, tailLen, tipRadius } = calcFlowMetrics(watts);
  const offsets = Array.from({ length: cometCount }, (_, idx) => -(dur / cometCount) * idx);

  return (
    <g>
      {/* Soft atmospheric optical bloom (no harsh dark tube) */}
      <path
        d={d}
        stroke={glowColor}
        strokeWidth={glowWidth}
        strokeLinecap="round"
        fill="none"
        opacity={glowOpacity}
        filter={`url(#${filterId})`}
      />
      {/* Ultra-crisp fiber-optic guide filament */}
      <path
        d={d}
        stroke={color}
        strokeWidth={coreWidth}
        strokeLinecap="round"
        fill="none"
        opacity="0.52"
      />
      {/* Subtle shimmering micro-stream along the fiber */}
      <path
        d={d}
        stroke={color}
        strokeWidth={coreWidth * 0.9}
        strokeLinecap="round"
        fill="none"
        opacity="0.72"
        className="flow-path-animated"
        style={{ animationDuration: `${Math.max(0.55, dur * 0.85)}s` }}
      />
      {/* Elongated luminous plasma comets aligned smoothly along the curve */}
      {offsets.map((beginOffset, idx) => (
        <g key={idx}>
          <animateMotion
            dur={`${dur}s`}
            begin={`${beginOffset.toFixed(2)}s`}
            repeatCount="indefinite"
            rotate="auto"
            path={d}
          />
          {/* Soft bloom tail */}
          <ellipse
            cx={-tailLen * 0.42}
            cy="0"
            rx={tailLen * 0.56}
            ry={tipRadius * 1.65}
            fill={`url(#${gradId})`}
            opacity="0.52"
          />
          {/* Razor-sharp tapered optical comet tail */}
          <rect
            x={-tailLen}
            y={-tipRadius * 0.62}
            width={tailLen}
            height={tipRadius * 1.24}
            rx={tipRadius * 0.62}
            fill={`url(#${gradId})`}
          />
          {/* White-hot leading energy head */}
          <circle cx="0" cy="0" r={tipRadius} fill="#ffffff" />
        </g>
      ))}
    </g>
  );
}

interface EnergyFlowCardProps {
  energy: EnergyState;
  onOpenDetails: () => void;
}

export const EnergyFlowCard = memo(function EnergyFlowCard({ energy, onOpenDetails }: EnergyFlowCardProps) {
  const uid = useId().replace(/:/g, '');
  const glowFilterId = `fiberGlow-${uid}`;
  const solarGradId = `cometSolar-${uid}`;
  const battGradId = `cometBatt-${uid}`;
  const gridGradId = `cometGrid-${uid}`;

  const {
    solarActive,
    batteryCharging,
    batteryDischarging,
    gridImporting,
    gridExporting,
    pvToHomeW,
    pvToBatteryW,
    pvToGridW,
    battToHomeW,
    gridToHomeW,
    gridToBattW,
    solarPct,
    battPct,
    gridPct,
    selfSufficiency,
  } = computeEnergyFlows(energy);

  const solarGlowStrength = Math.min(0.5, (energy.solarW / 6000) * 0.48);

  const batteryDisplayW = batteryCharging
    ? energy.batteryChargingW
    : batteryDischarging
      ? energy.batteryDischargingW
      : 0;

  const gridDisplayW = gridExporting ? energy.gridExportW : gridImporting ? energy.gridImportW : 0;

  const netLabel = gridExporting
    ? `Export +${formatPower(energy.gridExportW)}`
    : gridImporting
      ? `Import -${formatPower(energy.gridImportW)}`
      : 'Grid Neutral';
  const netTone = gridExporting ? 'export' : gridImporting ? 'import' : 'neutral';

  return (
    <LiquidCard
      id="energy-flow-card"
      className="energy-card energy-card-hero"
      interactive
      delay={0.03}
      role="button"
      tabIndex={0}
      aria-label="Energy Flow details"
      onClick={onOpenDetails}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenDetails();
        }
      }}
    >
      <img
        src={energy.houseImageUrl}
        alt="Modern House New House 758 G1"
        className="energy-house-bg"
      />
      <div className="energy-house-overlay" />
      <div
        className="energy-solar-sunbeam"
        aria-hidden="true"
        style={{ opacity: solarActive ? solarGlowStrength : 0 }}
      />

      <div className="energy-card-inner">
        <div className="energy-card-header">
          <div className="card-title-group">
            <h2 className="card-title">Energy Flow</h2>
            <p className="card-subtitle">New House 758 G1 • Live Power Balance</p>
          </div>
          <div className="energy-header-right">
            <span className="energy-badge">
              <AnimatedNumber value={selfSufficiency} suffix="% Self-sufficient" />
            </span>
            <span className="card-expand-dot" aria-hidden="true">
              <ArrowUpRight size={14} />
            </span>
          </div>
        </div>

        {/* Fiber-Optic Comet Streams + Ultra-Clear Frosted Glass Nodes */}
        <div className="energy-stage">
          <svg
            viewBox="0 0 740 210"
            preserveAspectRatio="none"
            className="energy-ribbons-svg"
            aria-hidden="true"
          >
            <defs>
              <filter id={glowFilterId} x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.4" />
              </filter>
              <linearGradient id={solarGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0" />
                <stop offset="62%" stopColor="#fbbf24" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#fef9c3" stopOpacity="1" />
              </linearGradient>
              <linearGradient id={battGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0" />
                <stop offset="62%" stopColor="#34d399" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#d1fae5" stopOpacity="1" />
              </linearGradient>
              <linearGradient id={gridGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0" />
                <stop offset="62%" stopColor="#38bdf8" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#e0f2fe" stopOpacity="1" />
              </linearGradient>
            </defs>

            {/* Solar PV -> House Usage */}
            <FiberCometConduit
              d="M 370 60 L 370 125"
              color="#fbbf24"
              glowColor="#f59e0b"
              watts={pvToHomeW}
              active={pvToHomeW >= FLOW_THRESHOLD_W}
              filterId={glowFilterId}
              gradId={solarGradId}
            />
            {/* Solar PV -> EcoFlow Battery */}
            <FiberCometConduit
              d="M 304 42 C 216 48, 152 76, 126 126"
              color="#34d399"
              glowColor="#10b981"
              watts={pvToBatteryW}
              active={pvToBatteryW >= FLOW_THRESHOLD_W}
              filterId={glowFilterId}
              gradId={battGradId}
            />
            {/* Solar PV -> Grid Export */}
            <FiberCometConduit
              d="M 436 42 C 524 48, 588 76, 614 126"
              color="#38bdf8"
              glowColor="#0ea5e9"
              watts={pvToGridW}
              active={pvToGridW >= FLOW_THRESHOLD_W}
              filterId={glowFilterId}
              gradId={gridGradId}
            />
            {/* EcoFlow Battery -> House Usage */}
            <FiberCometConduit
              d="M 218 151 L 296 151"
              color="#34d399"
              glowColor="#10b981"
              watts={battToHomeW}
              active={battToHomeW >= FLOW_THRESHOLD_W}
              filterId={glowFilterId}
              gradId={battGradId}
            />
            {/* Grid Import -> House Usage */}
            <FiberCometConduit
              d="M 538 151 L 444 151"
              color="#38bdf8"
              glowColor="#0ea5e9"
              watts={gridToHomeW}
              active={gridToHomeW >= FLOW_THRESHOLD_W}
              filterId={glowFilterId}
              gradId={gridGradId}
            />
            {/* Grid Import -> EcoFlow Battery (Night / Forced Grid Charging) */}
            <FiberCometConduit
              d="M 604 176 C 496 205, 244 205, 136 176"
              color="#38bdf8"
              glowColor="#0ea5e9"
              watts={gridToBattW}
              active={gridToBattW >= FLOW_THRESHOLD_W}
              filterId={glowFilterId}
              gradId={gridGradId}
            />
          </svg>

          {/* Node 1: Solar PV (3D Solar Array) */}
          <div className={`energy-glass-node node-solar ${solarActive ? 'is-active' : ''}`}>
            <div className="energy-node-3d-icon">
              <RealisticSolarPvIcon active={solarActive} size={36} />
            </div>
            <div className="energy-node-text">
              <span className="energy-node-label">Solar PV</span>
              <span className="energy-node-val solar">
                <PowerValue watts={energy.solarW} />
              </span>
            </div>
          </div>

          {/* Node 2: EcoFlow Storage (3D EcoFlow Station + Live Temp) */}
          <div className={`energy-glass-node node-battery ${batteryCharging || batteryDischarging ? 'is-active' : ''}`}>
            <div className="energy-node-3d-icon">
              <RealisticEcoFlowIcon
                soc={energy.batterySoc}
                charging={batteryCharging}
                discharging={batteryDischarging}
                size={38}
              />
            </div>
            <div className="energy-node-text">
              <span className="energy-node-label">
                {batteryCharging ? 'Charging' : batteryDischarging ? 'Discharge' : 'Storage'}
                <span className="energy-temp-tag">
                  <Thermometer size={9} /> {energy.batteryTempC.toFixed(0)}°C
                </span>
              </span>
              <span className="energy-node-val">
                <AnimatedNumber value={energy.batterySoc} suffix="%" />
                <span className="energy-node-dot"> • </span>
                <span className="energy-node-sub">
                  <PowerValue watts={batteryDisplayW} />
                </span>
              </span>
            </div>
          </div>

          {/* Node 3: House Usage (3D Modern House 758 G1) */}
          <div className="energy-glass-node node-home is-active">
            <div className="energy-node-3d-icon">
              <RealisticSmartHouseIcon loadW={energy.homeW} size={36} />
            </div>
            <div className="energy-node-text">
              <span className="energy-node-label">House Usage</span>
              <span className="energy-node-val">
                <PowerValue watts={energy.homeW} />
              </span>
            </div>
          </div>

          {/* Node 4: Grid Import / Export (3D Transmission Tower) */}
          <div className={`energy-glass-node node-grid ${gridImporting || gridExporting ? 'is-active' : ''}`}>
            <div className="energy-node-3d-icon">
              <RealisticGridTowerIcon
                importing={gridImporting}
                exporting={gridExporting}
                size={36}
              />
            </div>
            <div className="energy-node-text">
              <span className="energy-node-label">
                {gridExporting ? 'Exporting' : gridImporting ? 'Importing' : 'Grid'}
              </span>
              <span className={`energy-node-val ${gridExporting ? 'export' : 'grid'}`}>
                <PowerValue watts={gridDisplayW} />
              </span>
            </div>
          </div>
        </div>

        {/* Live House Power Sources & Net Balance Bar */}
        <div className="energy-live-balance-bar">
          <div className="energy-balance-top">
            <div className="energy-source-legend">
              <span className="energy-src-item">
                <i className="src-dot solar" />
                PV <b>{solarPct}%</b>
              </span>
              <span className="energy-src-item">
                <i className="src-dot battery" />
                EcoFlow <b>{battPct}%</b>
              </span>
              <span className="energy-src-item">
                <i className="src-dot grid" />
                Grid <b>{gridPct}%</b>
              </span>
            </div>
            <span className={`energy-net-pill ${netTone}`}>
              {netLabel}
            </span>
          </div>

          <div className="energy-balance-track" aria-label="Live house power source mix">
            <motion.div
              className="energy-balance-seg solar"
              animate={{ width: `${solarPct}%` }}
              transition={{ type: 'spring', stiffness: 220, damping: 28 }}
            />
            <motion.div
              className="energy-balance-seg battery"
              animate={{ width: `${battPct}%` }}
              transition={{ type: 'spring', stiffness: 220, damping: 28 }}
            />
            <motion.div
              className="energy-balance-seg grid"
              animate={{ width: `${gridPct}%` }}
              transition={{ type: 'spring', stiffness: 220, damping: 28 }}
            />
          </div>
        </div>
      </div>
    </LiquidCard>
  );
});
