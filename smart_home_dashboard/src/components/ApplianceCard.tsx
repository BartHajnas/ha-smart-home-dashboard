import { memo } from 'react';
import { motion } from 'motion/react';
import { ApplianceState, WaterState } from '../types';
import { LiquidCard } from './LiquidCard';
import { AnimatedNumber } from './AnimatedNumber';
import { RealisticApplianceIcon, RealisticWaterMeterIcon } from './RealisticIcons';

export function getApplianceAccent(state: ApplianceState): string {
  if (state.status === 'running') {
    return state.icon === 'washer' ? '#38bdf8' : '#f59e0b';
  }
  if (state.status === 'done') return '#10b981';
  return '#64748b';
}

interface AppliancesPanelProps {
  appliances: ApplianceState[];
  water: WaterState;
  onSelectAppliance: (id: string) => void;
  onOpenWaterDetails: () => void;
}

export const AppliancesPanel = memo(function AppliancesPanel({
  appliances,
  water,
  onSelectAppliance,
  onOpenWaterDetails,
}: AppliancesPanelProps) {
  const runningCount = appliances.filter((a) => a.status === 'running').length;
  const waterGoalLiters = 500;
  const waterPct = Math.min(100, Math.round((water.todayLiters / waterGoalLiters) * 100));
  const waterAccent = water.leakDetected ? '#ef4444' : '#38bdf8';

  return (
    <LiquidCard
      id="appliances-panel"
      className="appliances-panel"
      delay={0.17}
      aria-label="Appliances and Water"
    >
      <div className="energy-card-header">
        <div className="card-title-group">
          <h2 className="card-title">Appliances &amp; Water</h2>
          <p className="card-subtitle">
            {runningCount > 0 ? `${runningCount} active` : 'Laundry idle'} • {water.todayLiters} L today
          </p>
        </div>
        <span className="section-meta-pill">
          {runningCount}/{appliances.length} ACTIVE
        </span>
      </div>

      <div className="appliances-stack">
        {appliances.map((appliance) => {
          const accent = getApplianceAccent(appliance);
          const statusLabel =
            appliance.status === 'running'
              ? appliance.remainingMinutes > 0
                ? `${appliance.remainingMinutes}m left`
                : 'Running'
              : appliance.status === 'done'
                ? 'Done'
                : 'Standby';
          return (
            <motion.button
              key={appliance.id}
              id={`appliance-card-${appliance.id}`}
              type="button"
              whileTap={{ scale: 0.98 }}
              className={`appliance-row-tile ${appliance.status === 'running' ? 'is-running' : ''}`}
              onClick={() => onSelectAppliance(appliance.id)}
              aria-label={`${appliance.name} ${appliance.status}`}
            >
              <RealisticApplianceIcon icon={appliance.icon} status={appliance.status} size={46} />
              <div className="appliance-row-body">
                <div className="appliance-row-top">
                  <span className="appliance-row-name">{appliance.name}</span>
                  <span
                    className="appliance-status-pill"
                    style={{
                      color: accent,
                      borderColor: `${accent}50`,
                      background: `${accent}18`,
                    }}
                  >
                    {statusLabel}
                  </span>
                </div>
                <div className="appliance-row-sub">
                  <span>
                    {!appliance.hasProgressSensor && appliance.todayKwh !== null
                      ? `${appliance.todayKwh.toFixed(2)} kWh today`
                      : `${appliance.program} • ${appliance.phase}`}
                  </span>
                  <span className="popup-value-mono" style={{ fontSize: '0.73rem' }}>
                    <AnimatedNumber value={appliance.powerW} suffix=" W" />
                  </span>
                </div>
                <div className="appliance-bar-track">
                  <motion.div
                    className={`appliance-bar-fill ${appliance.status === 'running' ? 'shimmer' : ''}`}
                    animate={{ width: `${appliance.progress}%` }}
                    transition={{ type: 'spring', stiffness: 220, damping: 28 }}
                    style={{ background: accent }}
                  />
                </div>
              </div>
            </motion.button>
          );
        })}

        {/* 3rd row: Water Usage Today in Liters (converted from m³) + Leak Status */}
        <motion.button
          id="water-today-card"
          type="button"
          whileTap={{ scale: 0.98 }}
          className={`appliance-row-tile ${water.leakDetected ? 'is-alert' : ''}`}
          onClick={onOpenWaterDetails}
          aria-label={`Water today ${water.todayLiters} liters`}
        >
          <RealisticWaterMeterIcon leakDetected={water.leakDetected} size={46} />
          <div className="appliance-row-body">
            <div className="appliance-row-top">
              <span className="appliance-row-name">Water Today</span>
              <span
                className="appliance-status-pill"
                style={{
                  color: water.leakDetected ? '#fca5a5' : '#6ee7b7',
                  borderColor: water.leakDetected ? 'rgba(239,68,68,0.55)' : 'rgba(16,185,129,0.45)',
                  background: water.leakDetected ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.16)',
                }}
              >
                {water.leakDetected ? 'Leak Alert!' : 'No Leak'}
              </span>
            </div>
            <div className="appliance-row-sub">
              <span>{water.todayM3.toFixed(3)} m³</span>
              <span className="popup-value-mono" style={{ fontSize: '0.78rem', color: waterAccent }}>
                <AnimatedNumber value={water.todayLiters} suffix=" L" />
              </span>
            </div>
            <div className="appliance-bar-track">
              <motion.div
                className="appliance-bar-fill"
                animate={{ width: `${waterPct}%` }}
                transition={{ type: 'spring', stiffness: 220, damping: 28 }}
                style={{ background: waterAccent }}
              />
            </div>
          </div>
        </motion.button>
      </div>
    </LiquidCard>
  );
});
