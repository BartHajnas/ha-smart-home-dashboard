import { useId } from 'react';
import { motion } from 'motion/react';
import { DemoScenario, EnergyState } from '../types';
import { Modal } from './Modal';
import { formatPower } from './EnergyFlowCard';
import { AnimatedNumber } from './AnimatedNumber';
import { computeEnergyFlows } from '../utils/energyFlow';

interface EnergyPopupProps {
  open: boolean;
  onClose: () => void;
  energy: EnergyState;
  demoMode: boolean;
  demoScenario: DemoScenario;
  onSelectScenario: (scenario: DemoScenario) => void;
}

const SCENARIO_OPTIONS: { id: DemoScenario; label: string }[] = [
  { id: 'sunny', label: 'Sunny' },
  { id: 'evening', label: 'Evening' },
  { id: 'battery', label: 'Battery' },
  { id: 'night', label: 'Night Grid' },
];

export function EnergyPopup({
  open,
  onClose,
  energy,
  demoMode,
  demoScenario,
  onSelectScenario,
}: EnergyPopupProps) {
  const uid = useId().replace(/:/g, '');
  const solarGradId = `solarAreaGrad-${uid}`;
  const homeGradId = `homeAreaGrad-${uid}`;
  const { solarPct, battPct, gridPct } = computeEnergyFlows(energy);

  const solarCurve = 'M 10 92 C 55 92, 85 88, 120 62 C 155 34, 190 12, 230 14 C 270 16, 305 44, 340 76 C 365 90, 395 92, 430 92';
  const homeCurve = 'M 10 74 C 55 76, 85 60, 120 64 C 155 68, 190 58, 230 62 C 270 66, 305 46, 345 42 C 380 38, 405 64, 430 70';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Energy & Storage Telemetry"
      subtitle="PV Production • EcoFlow Battery • Grid Import & Export"
      wide
    >
      <div className="kpi-grid-2">
        <div className="kpi-tile">
          <span className="kpi-label">PV Solar Power</span>
          <span className="kpi-value" style={{ color: '#fbbf24' }}>
            {formatPower(energy.solarW)}
          </span>
          <span className="control-sub">
            {energy.solarTodayKwh !== null ? `Today: ${energy.solarTodayKwh.toFixed(1)} kWh` : 'Live PV power'}
          </span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label">House Usage</span>
          <span className="kpi-value">{formatPower(energy.homeW)}</span>
          <span className="control-sub">
            {energy.homeTodayKwh !== null ? `Today: ${energy.homeTodayKwh.toFixed(1)} kWh` : 'Live house load'}
          </span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label">EcoFlow Battery Storage</span>
          <span className="kpi-value" style={{ color: '#34d399' }}>
            <AnimatedNumber value={energy.batterySoc} suffix="%" /> • {energy.batteryTempC.toFixed(1)}°C
          </span>
          <span className="control-sub">
            Chg: {formatPower(energy.batteryChargingW)} / Dis: {formatPower(energy.batteryDischargingW)}
          </span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label">Grid Live Exchange</span>
          <span className="kpi-value" style={{ color: '#38bdf8' }}>
            {energy.gridExportW > 20 ? `-${formatPower(energy.gridExportW)}` : formatPower(energy.gridImportW)}
          </span>
          <span className="control-sub">
            Imp: {formatPower(energy.gridImportW)} / Exp: {formatPower(energy.gridExportW)}
          </span>
        </div>
      </div>

      {/* 24h Solar vs Home Production Profile */}
      <div className="popup-section">
        <div className="popup-label-row">
          <span>24h Solar vs. House Profile</span>
          <span className="control-sub">
            <span style={{ color: '#fbbf24' }}>● Solar</span> &nbsp;
            <span style={{ color: '#38bdf8' }}>● House</span>
          </span>
        </div>
        <div className="energy-chart-box">
          <svg viewBox="0 0 440 108" className="energy-chart-svg" aria-label="24 hour energy trend">
            <defs>
              <linearGradient id={solarGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id={homeGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <line x1="10" y1="92" x2="430" y2="92" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
            <path d={`${solarCurve} L 430 92 L 10 92 Z`} fill={`url(#${solarGradId})`} />
            <path d={solarCurve} fill="none" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" />
            <path d={`${homeCurve} L 430 92 L 10 92 Z`} fill={`url(#${homeGradId})`} />
            <path d={homeCurve} fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
            <text x="14" y="105" fill="#64748b" fontSize="10" fontFamily="JetBrains Mono, monospace">00:00</text>
            <text x="112" y="105" fill="#64748b" fontSize="10" fontFamily="JetBrains Mono, monospace">06:00</text>
            <text x="212" y="105" fill="#64748b" fontSize="10" fontFamily="JetBrains Mono, monospace">12:00</text>
            <text x="312" y="105" fill="#64748b" fontSize="10" fontFamily="JetBrains Mono, monospace">18:00</text>
            <text x="400" y="105" fill="#64748b" fontSize="10" fontFamily="JetBrains Mono, monospace">24:00</text>
          </svg>
        </div>
      </div>

      <div className="popup-section">
        <div className="popup-label-row">
          <span>Live House Power Sources</span>
          <span className="popup-value-mono">{formatPower(energy.homeW)}</span>
        </div>
        <div className="breakdown-bar">
          <div style={{ width: `${solarPct}%`, background: '#f59e0b', transition: 'width 320ms ease' }} />
          <div style={{ width: `${battPct}%`, background: '#10b981', transition: 'width 320ms ease' }} />
          <div style={{ width: `${gridPct}%`, background: '#38bdf8', transition: 'width 320ms ease' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: '#94a3b8' }}>
          <span>Solar {solarPct}%</span>
          <span>Battery {battPct}%</span>
          <span>Grid {gridPct}%</span>
        </div>
      </div>

      {(energy.forecastTodayKwh != null ||
        energy.forecastTomorrowKwh != null ||
        energy.co2Intensity != null ||
        energy.batterySoh != null) && (
        <div className="popup-section">
          <div className="popup-label-row">
            <span>PV Forecast &amp; EcoFlow Health</span>
            {energy.backupReservePct != null && (
              <span className="control-sub">Backup Reserve {Math.round(energy.backupReservePct)}%</span>
            )}
          </div>
          <div className="kpi-grid-2">
            <div className="kpi-tile">
              <span className="kpi-label">PV Forecast Today / Tomorrow</span>
              <span className="kpi-value" style={{ fontSize: '1.02rem', color: '#fbbf24' }}>
                {energy.forecastTodayKwh != null ? energy.forecastTodayKwh.toFixed(2) : '—'} /{' '}
                {energy.forecastTomorrowKwh != null ? energy.forecastTomorrowKwh.toFixed(2) : '—'} kWh
              </span>
            </div>
            <div className="kpi-tile">
              <span className="kpi-label">Grid CO₂ / EcoFlow SoH</span>
              <span className="kpi-value" style={{ fontSize: '1.02rem', color: '#34d399' }}>
                {energy.co2Intensity != null ? `${Math.round(energy.co2Intensity)} g` : '—'} •{' '}
                {energy.batterySoh != null ? `${Math.round(energy.batterySoh)}%` : '—'}
                {energy.batteryCycles != null ? ` (${Math.round(energy.batteryCycles)} cyc)` : ''}
              </span>
            </div>
          </div>
        </div>
      )}

      {demoMode && (
        <div className="popup-section">
          <div className="popup-label-row">
            <span>Demo Scenario</span>
            <span className="control-sub">Test live flow speed &amp; direction</span>
          </div>
          <div className="segmented-glass-track">
            {SCENARIO_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`segmented-glass-btn ${demoScenario === opt.id ? 'active' : ''}`}
                onClick={() => onSelectScenario(opt.id)}
              >
                {demoScenario === opt.id && (
                  <motion.span
                    layoutId="energyScenarioPill"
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
    </Modal>
  );
}
