import { Droplets, Flame, Leaf, Power, Snowflake, Thermometer } from 'lucide-react';
import { motion } from 'motion/react';
import { HeatingState, HeatPumpMode } from '../types';
import { Modal } from './Modal';
import { getHeatPumpAccent, HeatPumpIcon } from './HeatingCard';

interface HeatingPopupProps {
  open: boolean;
  onClose: () => void;
  heating: HeatingState;
  onUpdate: (patch: { mode?: HeatPumpMode; targetTempC?: number; dhwTargetC?: number; dhwBoost?: boolean }) => void;
}

const MODES: { id: HeatPumpMode; label: string; Icon: typeof Flame }[] = [
  { id: 'heating', label: 'Heating', Icon: Flame },
  { id: 'cooling', label: 'Cooling', Icon: Snowflake },
  { id: 'eco', label: 'Eco', Icon: Leaf },
  { id: 'off', label: 'Off', Icon: Power },
];

export function HeatingPopup({ open, onClose, heating, onUpdate }: HeatingPopupProps) {
  const accent = getHeatPumpAccent(heating.mode);
  const dialR = 47;
  const dialCirc = 2 * Math.PI * dialR;
  const targetRatio = Math.max(0.05, Math.min(1, (heating.targetTempC - 14) / 16));
  const dialOffset = dialCirc * (1 - targetRatio * 0.75);
  const targetAngleRad = ((135 + targetRatio * 270) * Math.PI) / 180;
  const dotX = 60 + dialR * Math.cos(targetAngleRad);
  const dotY = 60 + dialR * Math.sin(targetAngleRad);
  const dhwTarget = heating.dhwTargetC ?? 45;
  const dhwPct = Math.max(0, Math.min(100, ((dhwTarget - 40) / 20) * 100));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={heating.name}
      subtitle="Climate control, efficiency & domestic hot water"
      accent={accent}
      icon={<Flame size={18} />}
      badge={
        <span className={`popup-badge ${heating.mode === 'off' ? 'muted' : heating.mode === 'eco' ? 'ok' : 'warn'}`}>
          {heating.mode.toUpperCase()}
        </span>
      }
      wide
    >
      {/* Circular Thermostat Dial Hero */}
      <div
        className="popup-hero-card"
        style={{
          background: `radial-gradient(circle at 22% 50%, ${accent}24, rgba(9, 14, 24, 0.82) 72%)`,
        }}
      >
        <div className="thermostat-hero-grid">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div className="thermostat-dial-wrap">
              <svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">
                {Array.from({ length: 28 }).map((_, i) => {
                  const deg = 135 + (i / 27) * 270;
                  const rad = (deg * Math.PI) / 180;
                  const isMajor = i % 9 === 0;
                  const r1 = isMajor ? 53 : 54.5;
                  const r2 = 58;
                  return (
                    <line
                      key={i}
                      x1={60 + r1 * Math.cos(rad)}
                      y1={60 + r1 * Math.sin(rad)}
                      x2={60 + r2 * Math.cos(rad)}
                      y2={60 + r2 * Math.sin(rad)}
                      stroke={isMajor ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.12)'}
                      strokeWidth={isMajor ? 1.5 : 1}
                      strokeLinecap="round"
                    />
                  );
                })}
                <circle
                  cx="60"
                  cy="60"
                  r={dialR}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.09)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={`${dialCirc * 0.75} ${dialCirc}`}
                  transform="rotate(135 60 60)"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={dialR}
                  fill="none"
                  stroke={accent}
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={dialCirc}
                  strokeDashoffset={dialOffset}
                  transform="rotate(135 60 60)"
                  style={{ transition: 'stroke-dashoffset 400ms ease, stroke 300ms ease' }}
                />
                <circle
                  cx={dotX}
                  cy={dotY}
                  r="4.2"
                  fill="#ffffff"
                  stroke={accent}
                  strokeWidth="2"
                  style={{ transition: 'cx 400ms ease, cy 400ms ease' }}
                />
              </svg>
              <div className="thermostat-dial-center">
                <HeatPumpIcon mode={heating.mode} size={30} />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.12rem', fontWeight: 700, marginTop: 2 }}>
                  {heating.indoorTempC.toFixed(1)}°
                </span>
              </div>
            </div>

            <div>
              <span className="kpi-label">Room Target</span>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', fontWeight: 700, lineHeight: 1.05, color: '#ffffff' }}>
                {heating.targetTempC.toFixed(1)}°C
              </div>
              <div className="control-sub" style={{ marginTop: 4 }}>
                Indoor {heating.indoorTempC.toFixed(1)}°C • Outdoor {heating.outdoorTempC.toFixed(1)}°C
              </div>
            </div>
          </div>

          <div className="temp-stepper">
            <motion.button
              type="button"
              whileTap={{ scale: 0.88 }}
              className="stepper-btn"
              aria-label="Decrease target temperature"
              onClick={() => onUpdate({ targetTempC: heating.targetTempC - 0.5 })}
            >
              −
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.88 }}
              className="stepper-btn"
              aria-label="Increase target temperature"
              onClick={() => onUpdate({ targetTempC: heating.targetTempC + 0.5 })}
            >
              +
            </motion.button>
          </div>
        </div>
      </div>

      <div className="popup-section">
        <div className="popup-label-row">
          <span>Operating Mode</span>
        </div>
        <div className="segmented-glass-track">
          {MODES.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              className={`segmented-glass-btn ${heating.mode === id ? 'active' : ''}`}
              onClick={() => onUpdate({ mode: id })}
            >
              {heating.mode === id && (
                <motion.span
                  layoutId="heatPumpModePill"
                  className="segmented-active-bg"
                  transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                />
              )}
              <span className="segmented-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Icon size={13} />
                {label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {(heating.hasDhwControl || heating.dhwTargetC !== null) && (
        <div className="dhw-tank-card">
          <div className="popup-label-row">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#fed7aa' }}>
              <Droplets size={15} color="#fb923c" /> Hot Water Tank (DHW)
            </span>
            <span className="popup-badge warn">
              Tank {heating.dhwTempC !== null ? `${heating.dhwTempC.toFixed(0)}°C` : '—'}
            </span>
          </div>
          <div className="luminous-slider-wrap">
            <div
              className="luminous-slider-fill"
              style={{
                width: `${Math.max(12, dhwPct)}%`,
                background: 'linear-gradient(90deg, rgba(245, 158, 11, 0.55), rgba(249, 115, 22, 0.85))',
              }}
            />
            <div className="luminous-slider-thumb" style={{ left: `${Math.max(12, dhwPct)}%` }} />
            <span className="luminous-slider-text">DHW Target</span>
            <span className="luminous-slider-val">{dhwTarget}°C</span>
            <input
              type="range"
              min={40}
              max={60}
              step={1}
              value={dhwTarget}
              className="luminous-slider-input"
              aria-label="DHW target temperature"
              onChange={(e) => onUpdate({ dhwTargetC: Number(e.target.value) })}
            />
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            className={`power-toggle-btn ${heating.dhwBoost ? 'is-on' : ''}`}
            onClick={() => onUpdate({ dhwBoost: !heating.dhwBoost })}
          >
            <Flame size={16} />
            {heating.dhwBoost ? 'DHW Boost Active — Tap to Stop' : 'Boost Hot Water (DHW)'}
          </motion.button>
        </div>
      )}

      <div className="kpi-grid-2">
        <div className="kpi-tile">
          <span className="kpi-label"><Thermometer size={12} color="#7dd3fc" /> Outdoor Temp</span>
          <span className="kpi-value">{heating.outdoorTempC.toFixed(1)}°C</span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label">
            <Droplets size={12} color="#fb923c" />
            {heating.supplyTempC !== null && heating.returnTempC !== null ? 'Supply / Return' : 'Leaving Water'}
          </span>
          <span className="kpi-value">
            {heating.supplyTempC !== null && heating.returnTempC !== null
              ? `${heating.supplyTempC.toFixed(1)}° / ${heating.returnTempC.toFixed(1)}°`
              : heating.supplyTempC !== null
                ? `${heating.supplyTempC.toFixed(1)}°C`
                : '—'}
          </span>
        </div>
        {heating.cop !== null ? (
          <div className="kpi-tile">
            <span className="kpi-label">Efficiency (COP)</span>
            <span className="kpi-value" style={{ color: '#34d399' }}>{heating.cop.toFixed(1)}</span>
          </div>
        ) : heating.dailyEnergyKwh !== null ? (
          <div className="kpi-tile">
            <span className="kpi-label">Today Heating</span>
            <span className="kpi-value" style={{ color: '#34d399' }}>{heating.dailyEnergyKwh} kWh</span>
          </div>
        ) : null}
        {heating.powerW !== null ? (
          <div className="kpi-tile">
            <span className="kpi-label">Live Power</span>
            <span className="kpi-value">{heating.powerW} W</span>
          </div>
        ) : heating.dhwDailyEnergyKwh !== null ? (
          <div className="kpi-tile">
            <span className="kpi-label">Today DHW</span>
            <span className="kpi-value">{heating.dhwDailyEnergyKwh} kWh</span>
          </div>
        ) : null}
      </div>

      {heating.rooms && heating.rooms.length > 0 && (
        <div className="popup-section">
          <div className="popup-label-row">
            <span>Room Sensors (BTHome)</span>
            <span className="popup-hint">Live temp &amp; humidity</span>
          </div>
          <div className="room-sensors-grid">
            {heating.rooms.map((room) => (
              <div key={room.id} className="room-sensor-card">
                <span className="room-sensor-name">{room.name}</span>
                <span className="room-sensor-temp">
                  {room.tempC !== null ? `${room.tempC.toFixed(1)}°C` : '—'}
                </span>
                <span className="room-sensor-hum">
                  {room.humidity !== null ? `${Math.round(room.humidity)}% RH` : 'Offline'}
                </span>
                {room.humidity !== null && (
                  <div className="popup-bar-track" style={{ height: 4, marginTop: 4 }}>
                    <div
                      className="popup-bar-fill"
                      style={{
                        width: `${Math.max(5, Math.min(100, room.humidity))}%`,
                        background: room.humidity > 65 ? '#f59e0b' : '#38bdf8',
                      }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}
