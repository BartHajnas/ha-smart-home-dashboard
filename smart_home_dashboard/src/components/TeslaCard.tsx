import { memo } from 'react';
import { ArrowUpRight, PlugZap, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { TeslaState } from '../types';
import { LiquidCard } from './LiquidCard';
import { AnimatedNumber } from './AnimatedNumber';

interface TeslaCardProps {
  tesla: TeslaState;
  onOpenDetails: () => void;
}

function tpmsLevel(bar: number): 'ok' | 'warn' | 'crit' {
  if (bar < 2.2) return 'crit';
  if (bar < 2.5) return 'warn';
  return 'ok';
}

const CHARGE_PARTICLES = [
  { left: '44%', bottom: '18%', delay: '0s', dur: '2.6s', size: 4 },
  { left: '53%', bottom: '14%', delay: '0.5s', dur: '3.1s', size: 3.5 },
  { left: '62%', bottom: '20%', delay: '1.1s', dur: '2.4s', size: 4.5 },
  { left: '70%', bottom: '15%', delay: '1.6s', dur: '2.9s', size: 3 },
  { left: '78%', bottom: '21%', delay: '0.8s', dur: '2.7s', size: 4 },
  { left: '84%', bottom: '16%', delay: '2.0s', dur: '3.2s', size: 3.5 },
  { left: '90%', bottom: '22%', delay: '1.3s', dur: '2.5s', size: 3 },
];

export const TeslaCard = memo(function TeslaCard({ tesla, onOpenDetails }: TeslaCardProps) {
  const isCharging = tesla.chargingState === 'Charging';
  const pulseDuration = Math.max(1.4, Math.min(3.4, 3.0 - tesla.chargingPowerKw * 0.16));

  const wheelPressures = [tesla.tpms.fl, tesla.tpms.fr, tesla.tpms.rl, tesla.tpms.rr];
  const minPressure = Math.min(...wheelPressures);
  const overallTpms = tpmsLevel(minPressure);

  return (
    <LiquidCard
      id="tesla-card"
      className="tesla-card"
      interactive
      delay={0.07}
      role="button"
      tabIndex={0}
      aria-label={`${tesla.name} details`}
      onClick={onOpenDetails}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenDetails();
        }
      }}
    >
      <img
        src={tesla.imageUrl}
        alt={`${tesla.name} ${tesla.subtitle}`}
        className="tesla-bg-img"
      />
      <div className="tesla-bg-overlay" />

      {/* Underbody Battery Induction Glow + Rising Energy Particles */}
      {(isCharging || tesla.chargerConnected) && (
        <div
          className={`tesla-induction-floor ${isCharging ? 'charging' : 'standby'}`}
          style={isCharging ? { animationDuration: `${pulseDuration}s` } : undefined}
          aria-hidden="true"
        />
      )}

      {isCharging && (
        <div className="tesla-charge-particles" aria-hidden="true">
          {CHARGE_PARTICLES.map((p, idx) => (
            <span
              key={idx}
              className="tesla-particle"
              style={{
                left: p.left,
                bottom: p.bottom,
                width: p.size,
                height: p.size,
                animationDelay: p.delay,
                animationDuration: p.dur,
              }}
            />
          ))}
        </div>
      )}

      {!isCharging && !tesla.chargerConnected && tesla.parkingBrakeOn && (
        <div className="tesla-brake-tail-glow" aria-hidden="true" />
      )}

      <div className="tesla-content">
        <div className="tesla-top">
          <div>
            <h2 className="tesla-name">{tesla.name}</h2>
            <p className="tesla-subtitle">
              {tesla.rangeKm !== null ? `${tesla.subtitle} • ${Math.round(tesla.rangeKm)} km` : tesla.subtitle}
            </p>
          </div>
          <div className="energy-header-right">
            <span
              className={`tesla-status-pill ${
                isCharging ? 'charging' : tesla.chargerConnected ? 'ready' : ''
              }`}
            >
              {isCharging ? (
                <>
                  <Zap size={12} className="anim-soft-pulse" />
                  {`Charging • ${tesla.chargingPowerKw.toFixed(1)} kW`}
                </>
              ) : tesla.chargerConnected ? (
                <>
                  <PlugZap size={12} />
                  Plugged In • Standby
                </>
              ) : (
                'Unplugged'
              )}
            </span>
            <span className="card-expand-dot" aria-hidden="true">
              <ArrowUpRight size={14} />
            </span>
          </div>
        </div>

        <div className="tesla-middle">
          <div className="tesla-soc-row">
            <span className="tesla-soc-big">
              <AnimatedNumber value={tesla.batterySoc} suffix="%" />
            </span>
            <span
              className={`tesla-energy-added-chip ${isCharging ? 'is-charging' : ''}`}
              title="Energy added this session"
            >
              +{tesla.energyAddedKwh.toFixed(1)} kWh
            </span>
          </div>

          <div className="tesla-battery-track">
            <motion.div
              className={`tesla-battery-fill ${isCharging ? 'charging' : ''}`}
              animate={{ width: `${Math.max(2, Math.min(100, tesla.batterySoc))}%` }}
              transition={{ type: 'spring', stiffness: 220, damping: 28 }}
            />
            {tesla.chargeLimit !== null && (
              <span
                className="tesla-limit-tick"
                style={{ left: `${tesla.chargeLimit}%` }}
                title={`Charge limit ${tesla.chargeLimit}%`}
              />
            )}
          </div>
        </div>

        <div className="tesla-bottom">
          <div className="tesla-glass-dock" aria-label="Tesla ESP32 telemetry">
            <span className={`dock-telemetry-pill ${tesla.chargerConnected ? 'active-green' : ''}`}>
              <PlugZap size={13} className={isCharging ? 'anim-soft-pulse' : undefined} />
              <span>{tesla.chargerConnected ? 'Plugged' : 'Unplugged'}</span>
            </span>

            <span className={`dock-telemetry-pill ${tesla.parkingBrakeOn ? 'active-rose' : 'active-blue'}`}>
              <span className="tesla-p-badge">P</span>
              <span>{tesla.parkingBrakeOn ? 'Parked' : 'Free'}</span>
            </span>

            <span className={`dock-telemetry-pill tpms-dock ${overallTpms}`}>
              <span className="tesla-tpms-mini-dots" aria-hidden="true">
                <i className={`tpms-dot ${tpmsLevel(tesla.tpms.fl)}`} />
                <i className={`tpms-dot ${tpmsLevel(tesla.tpms.fr)}`} />
                <i className={`tpms-dot ${tpmsLevel(tesla.tpms.rl)}`} />
                <i className={`tpms-dot ${tpmsLevel(tesla.tpms.rr)}`} />
              </span>
              <span>{minPressure.toFixed(1)} bar</span>
            </span>
          </div>
        </div>
      </div>
    </LiquidCard>
  );
});
