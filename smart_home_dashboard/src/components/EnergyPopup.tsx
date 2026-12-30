import { useId } from 'react';
import { BatteryCharging, Home, Leaf, PlugZap, Sun, Zap } from 'lucide-react';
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
  const selfSufficiency = Math.max(0, Math.min(100, solarPct + battPct));
  const ringR = 43;
  const ringCirc = 2 * Math.PI * ringR;
  const ringOffset = ringCirc * (1 - selfSufficiency / 100);
  const innerR = 32;
  const innerCirc = 2 * Math.PI * innerR;
  const innerOffset = innerCirc * (1 - Math.max(0, Math.min(100, energy.batterySoc)) / 100);

  const nowHour = new Date().getHours() + new Date().getMinutes() / 60;
  const nowX = Math.round(10 + (nowHour / 24) * 420);

  const co2 = energy.co2Intensity;
  const co2Tier = co2 === null || co2 === undefined ? null : co2 < 150 ? 'Clean' : co2 < 300 ? 'Moderate' : 'High';
  const co2Color = co2Tier === 'Clean' ? '#34d399' : co2Tier === 'Moderate' ? '#fbbf24' : '#f87171';

  const isExporting = energy.gridExportW > 20;
  const isImporting = energy.gridImportW > 20;
  const badgeNode = isExporting ? (
    <span className="popup-badge ok">Exporting</span>
  ) : !isImporting ? (
    <span className="popup-badge ok">Self-Powered</span>
  ) : (
    <span className="popup-badge info">Grid Import</span>
  );

  const solarCurve = 'M 10 92 C 55 92, 85 88, 120 62 C 155 34, 190 12, 230 14 C 270 16, 305 44, 340 76 C 365 90, 395 92, 430 92';
  const homeCurve = 'M 10 74 C 55 76, 85 60, 120 64 C 155 68, 190 58, 230 62 C 270 66, 305 46, 345 42 C 380 38, 405 64, 430 70';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Energy & Storage Telemetry"
      subtitle="PV Production • EcoFlow Battery • Grid Import & Export"
      accent="#f59e0b"
      icon={<Zap size={18} />}
      badge={badgeNode}
      wide
    >
      {/* Dual Concentric Self-Sufficiency & EcoFlow Hero */}
      <div
        className="popup-hero-card"
        style={{
          background:
            'radial-gradient(circle at 18% 50%, rgba(245, 158, 11, 0.16), rgba(16, 185, 129, 0.08) 45%, rgba(9, 14, 24, 0.78) 80%)',
        }}
      >
        <div className="energy-hero-grid">
          <div className="energy-ring-wrap">
            <svg viewBox="0 0 104 104" width="104" height="104" aria-hidden="true">
              <circle cx="52" cy="52" r={ringR} fill="none" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="7" />
              <circle
                cx="52"
                cy="52"
                r={ringR}
                fill="none"
                stroke={selfSufficiency >= 70 ? '#10b981' : selfSufficiency >= 30 ? '#f59e0b' : '#38bdf8'}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringOffset}
                transform="rotate(-90 52 52)"
                style={{ transition: 'stroke-dashoffset 500ms ease, stroke 350ms ease' }}
              />
              <circle cx="52" cy="52" r={innerR} fill="none" stroke="rgba(255, 255, 255, 0.06)" strokeWidth="5" />
              <circle
                cx="52"
                cy="52"
                r={innerR}
                fill="none"
                stroke="#34d399"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={innerCirc}
                strokeDashoffset={innerOffset}
                transform="rotate(-90 52 52)"
                style={{ transition: 'stroke-dashoffset 500ms ease' }}
              />
            </svg>
            <div className="energy-ring-center">
              <span className="energy-ring-pct">{selfSufficiency}%</span>
              <span className="energy-ring-sub">Self</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#f8fafc' }}>
                EcoFlow Storage
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.92rem', fontWeight: 700, color: '#34d399' }}>
                <AnimatedNumber value={energy.batterySoc} suffix="%" /> • {energy.batteryTempC.toFixed(1)}°C
              </span>
            </div>
            <div className="popup-bar-track" style={{ height: 8, marginTop: 0 }}>
              <div
                className="popup-bar-fill"
                style={{
                  width: `${Math.max(4, Math.min(100, energy.batterySoc))}%`,
                  background: 'linear-gradient(90deg, #059669, #34d399)',
                }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', color: '#94a3b8' }}>
              <span>
                {energy.batteryChargingW > 20
                  ? `Charging +${formatPower(energy.batteryChargingW)}`
                  : energy.batteryDischargingW > 20
                    ? `Discharging -${formatPower(energy.batteryDischargingW)}`
                    : 'Battery Idle'}
              </span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>
                PV {formatPower(energy.solarW)} → Home {formatPower(energy.homeW)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="kpi-grid-2">
        <div className="kpi-tile">
          <span className="kpi-label"><Sun size={12} color="#fbbf24" /> PV Solar Power</span>
          <span className="kpi-value" style={{ color: '#fbbf24' }}>
            {formatPower(energy.solarW)}
          </span>
          <span className="control-sub">
            {energy.solarTodayKwh !== null ? `Today: ${energy.solarTodayKwh.toFixed(1)} kWh` : 'Live PV power'}
          </span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label"><Home size={12} color="#f8fafc" /> House Usage</span>
          <span className="kpi-value">{formatPower(energy.homeW)}</span>
          <span className="control-sub">
            {energy.homeTodayKwh !== null ? `Today: ${energy.homeTodayKwh.toFixed(1)} kWh` : 'Live house load'}
          </span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label"><BatteryCharging size={12} color="#34d399" /> EcoFlow Battery</span>
          <span className="kpi-value" style={{ color: '#34d399' }}>
            <AnimatedNumber value={energy.batterySoc} suffix="%" /> • {energy.batteryTempC.toFixed(1)}°C
          </span>
          <span className="control-sub">
            Chg: {formatPower(energy.batteryChargingW)} / Dis: {formatPower(energy.batteryDischargingW)}
          </span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label"><PlugZap size={12} color="#38bdf8" /> Grid Live Exchange</span>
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
            <span style={{ color: '#38bdf8' }}>● House</span> &nbsp;
            <span style={{ color: '#94a3b8' }}>┆ Now</span>
          </span>
        </div>
        <div className="energy-chart-box">
          <svg viewBox="0 0 440 108" className="energy-chart-svg" aria-label="24 hour energy trend">
            <defs>
              <linearGradient id={solarGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.44" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id={homeGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <line x1="10" y1="30" x2="430" y2="30" stroke="rgba(255,255,255,0.04)" strokeDasharray="3 4" strokeWidth="1" />
            <line x1="10" y1="60" x2="430" y2="60" stroke="rgba(255,255,255,0.04)" strokeDasharray="3 4" strokeWidth="1" />
            <line x1="10" y1="92" x2="430" y2="92" stroke="rgba(255,255,255,0.09)" strokeWidth="1" />
            <path d={`${solarCurve} L 430 92 L 10 92 Z`} fill={`url(#${solarGradId})`} />
            <path d={solarCurve} fill="none" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" />
            <path d={`${homeCurve} L 430 92 L 10 92 Z`} fill={`url(#${homeGradId})`} />
            <path d={homeCurve} fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
            <line x1={nowX} y1="10" x2={nowX} y2="92" stroke="rgba(248, 250, 252, 0.36)" strokeDasharray="2 3" strokeWidth="1.2" />
            <circle cx="230" cy="14" r="3.5" fill="#fbbf24" />
            <circle cx="230" cy="62" r="3.5" fill="#38bdf8" />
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
              <span className="kpi-label"><Sun size={12} color="#fbbf24" /> PV Forecast Today / Tomorrow</span>
              <span className="kpi-value" style={{ fontSize: '1.02rem', color: '#fbbf24' }}>
                {energy.forecastTodayKwh != null ? energy.forecastTodayKwh.toFixed(2) : '—'} /{' '}
                {energy.forecastTomorrowKwh != null ? energy.forecastTomorrowKwh.toFixed(2) : '—'} kWh
              </span>
            </div>
            <div className="kpi-tile">
              <span className="kpi-label" style={{ justifyContent: 'space-between', width: '100%' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Leaf size={12} color={co2Color} /> Grid CO₂ / SoH
                </span>
                {co2Tier && <span style={{ color: co2Color, fontWeight: 700 }}>{co2Tier}</span>}
              </span>
              <span className="kpi-value" style={{ fontSize: '1.02rem', color: '#34d399' }}>
                {co2 != null ? `${Math.round(co2)} g` : '—'} •{' '}
                {energy.batterySoh != null ? `${Math.round(energy.batterySoh)}%` : '—'}
                {energy.batteryCycles != null ? ` (${Math.round(energy.batteryCycles)} cyc)` : ''}
              </span>
              {energy.batterySoh != null && (
                <div className="popup-bar-track">
                  <div
                    className="popup-bar-fill"
                    style={{ width: `${Math.min(100, energy.batterySoh)}%`, background: '#34d399' }}
                  />
                </div>
              )}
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
