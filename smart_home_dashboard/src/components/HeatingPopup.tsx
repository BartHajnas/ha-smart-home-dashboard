import { Droplets, Flame, Leaf, Power, Snowflake } from 'lucide-react';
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

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={heating.name}
      subtitle="Climate control, efficiency & domestic hot water"
      wide
    >
      <div
        className="switch-hero-preview"
        style={{
          background: `radial-gradient(circle at 50% 45%, ${accent}2e, rgba(15, 23, 42, 0.4) 72%)`,
          gap: 24,
        }}
      >
        <HeatPumpIcon mode={heating.mode} size={74} />
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2.2rem', fontWeight: 600, lineHeight: 1 }}>
            {heating.indoorTempC.toFixed(1)}°C
          </div>
          <div className="control-sub" style={{ marginTop: 4 }}>
            Target: {heating.targetTempC.toFixed(1)}°C • {heating.mode.toUpperCase()}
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

      <div className="popup-section">
        <div className="popup-label-row">
          <span>Room Target Temperature</span>
          <div className="temp-stepper">
            <motion.button
              type="button"
              whileTap={{ scale: 0.88 }}
              className="stepper-btn"
              onClick={() => onUpdate({ targetTempC: heating.targetTempC - 0.5 })}
            >
              −
            </motion.button>
            <span className="popup-value-mono" style={{ minWidth: 56, textAlign: 'center' }}>
              {heating.targetTempC.toFixed(1)}°C
            </span>
            <motion.button
              type="button"
              whileTap={{ scale: 0.88 }}
              className="stepper-btn"
              onClick={() => onUpdate({ targetTempC: heating.targetTempC + 0.5 })}
            >
              +
            </motion.button>
          </div>
        </div>
      </div>

      {(heating.hasDhwControl || heating.dhwTargetC !== null) && (
        <div className="popup-section">
          <div className="popup-label-row">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Droplets size={14} /> Hot Water Tank (DHW: {heating.dhwTempC !== null ? `${heating.dhwTempC.toFixed(0)}°C` : '—'})
            </span>
            <span className="popup-value-mono">Target {heating.dhwTargetC ?? 45}°C</span>
          </div>
          <input
            type="range"
            min={40}
            max={60}
            step={1}
            value={heating.dhwTargetC ?? 45}
            className="range-slider"
            aria-label="DHW target temperature"
            onChange={(e) => onUpdate({ dhwTargetC: Number(e.target.value) })}
          />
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
          <span className="kpi-label">Outdoor Temp</span>
          <span className="kpi-value">{heating.outdoorTempC.toFixed(1)}°C</span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label">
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
              </div>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}
