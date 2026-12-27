import { useId } from 'react';
import { TeslaConfig, TeslaState } from '../types';
import { Modal } from './Modal';

interface TeslaPopupProps {
  open: boolean;
  onClose: () => void;
  tesla: TeslaState;
  teslaConfig: TeslaConfig;
  demoMode: boolean;
  onAction: (action: {
    toggleCharging?: boolean;
    toggleChargerConnected?: boolean;
    toggleParkingBrake?: boolean;
    toggleLowTireDemo?: boolean;
  }) => void;
}

function tpmsStatus(bar: number): 'ok' | 'warn' | 'crit' {
  if (bar < 2.2) return 'crit';
  if (bar < 2.5) return 'warn';
  return 'ok';
}

function tpmsStroke(bar: number): string {
  const s = tpmsStatus(bar);
  if (s === 'crit') return '#ef4444';
  if (s === 'warn') return '#f59e0b';
  return '#10b981';
}

function TeslaChassisTpmsSvg({ tesla }: { tesla: TeslaState }) {
  const uid = useId().replace(/:/g, '');
  const isCharging = tesla.chargingState === 'Charging';
  const fillPct = Math.max(0.08, Math.min(1, tesla.batterySoc / 100));
  const packHeight = 76;
  const filledH = Math.round(packHeight * fillPct);
  const packY = 82 + (packHeight - filledH);

  return (
    <svg viewBox="0 0 140 236" className="tesla-chassis-svg" aria-hidden="true">
      <defs>
        <linearGradient id={`carBody-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="35%" stopColor="#475569" />
          <stop offset="50%" stopColor="#64748b" />
          <stop offset="65%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id={`glassRoof-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#020617" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#0f172a" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0.94" />
        </linearGradient>
        <linearGradient id={`hvPack-${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#059669" stopOpacity="0.95" />
          <stop offset="65%" stopColor="#10b981" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#6ee7b7" stopOpacity="1" />
        </linearGradient>
        <filter id={`chassisGlow-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id={`packClip-${uid}`}>
          <rect x="49" y="82" width="42" height={packHeight} rx="6" />
        </clipPath>
      </defs>

      {/* Soft ground shadow + concentric induction aura when charging */}
      <ellipse cx="70" cy="122" rx="46" ry="96" fill="rgba(0,0,0,0.48)" />
      {isCharging && (
        <>
          <ellipse
            cx="70"
            cy="120"
            rx="50"
            ry="64"
            fill="rgba(16, 185, 129, 0.14)"
            stroke="rgba(52, 211, 153, 0.35)"
            strokeWidth="1"
            className="tesla-battery-cell-pulse"
          />
          <ellipse
            cx="70"
            cy="120"
            rx="62"
            ry="82"
            fill="none"
            stroke="rgba(52, 211, 153, 0.22)"
            strokeWidth="1"
            className="anim-soft-pulse"
          />
        </>
      )}

      {/* 4 Animated Wheels with live TPMS ring */}
      {[
        { x: 24, y: 50, bar: tesla.tpms.fl },
        { x: 104, y: 50, bar: tesla.tpms.fr },
        { x: 24, y: 158, bar: tesla.tpms.rl },
        { x: 104, y: 158, bar: tesla.tpms.rr },
      ].map((w, idx) => {
        const stroke = tpmsStroke(w.bar);
        const st = tpmsStatus(w.bar);
        return (
          <g key={idx}>
            <rect
              x={w.x}
              y={w.y}
              width="12"
              height="32"
              rx="4"
              fill="#0f172a"
              stroke={stroke}
              strokeWidth={st === 'crit' ? 2.2 : 1.4}
              className={st === 'crit' ? 'anim-soft-pulse' : undefined}
            />
            {st !== 'ok' && (
              <rect
                x={w.x - 3}
                y={w.y - 3}
                width="18"
                height="38"
                rx="6"
                fill="none"
                stroke={stroke}
                strokeWidth="1.2"
                strokeOpacity="0.65"
                className="anim-soft-pulse"
              />
            )}
          </g>
        );
      })}

      {/* Main Model Y Body Silhouette */}
      <path
        d="M46 28 C58 20, 82 20, 94 28 C105 35, 108 56, 108 78 L108 168 C108 192, 102 209, 88 214 C77 217, 63 217, 52 214 C38 209, 32 192, 32 168 L32 78 C32 56, 35 35, 46 28 Z"
        fill={`url(#carBody-${uid})`}
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1.2"
      />

      {/* Side Mirrors */}
      <path d="M32 72 L20 77 L21 83 L32 81 Z" fill="#475569" stroke="rgba(255,255,255,0.18)" strokeWidth="0.8" />
      <path d="M108 72 L120 77 L119 83 L108 81 Z" fill="#475569" stroke="rgba(255,255,255,0.18)" strokeWidth="0.8" />

      {/* Hood crease */}
      <path d="M44 40 Q70 30 96 40" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />

      {/* Panoramic Glass Roof + Windshield + Rear Glass */}
      <path
        d="M40 72 C52 56, 88 56, 100 72 L97 166 C90 190, 50 190, 43 166 Z"
        fill={`url(#glassRoof-${uid})`}
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1"
      />

      {/* Illuminated Skateboard HV Battery Pack inside the floorpan */}
      <rect
        x="49"
        y="82"
        width="42"
        height={packHeight}
        rx="6"
        fill="rgba(2, 6, 23, 0.72)"
        stroke={isCharging ? 'rgba(52, 211, 153, 0.65)' : tesla.chargerConnected ? 'rgba(56, 189, 248, 0.38)' : 'rgba(255,255,255,0.16)'}
        strokeWidth="1.1"
      />
      <g clipPath={`url(#packClip-${uid})`}>
        <rect
          x="49"
          y={packY}
          width="42"
          height={filledH}
          fill={isCharging ? `url(#hvPack-${uid})` : tesla.chargerConnected ? 'rgba(16, 185, 129, 0.52)' : 'rgba(52, 211, 153, 0.32)'}
          filter={isCharging ? `url(#chassisGlow-${uid})` : undefined}
          className={isCharging ? 'tesla-battery-cell-pulse' : undefined}
        />
        {/* Segmented HV battery cell dividers */}
        {[94, 106, 118, 130, 142].map((cy) => (
          <line key={cy} x1="49" y1={cy} x2="91" y2={cy} stroke="rgba(6, 9, 15, 0.65)" strokeWidth="2" />
        ))}
        <line x1="70" y1="82" x2="70" y2="158" stroke="rgba(6, 9, 15, 0.5)" strokeWidth="1.5" />
      </g>

      {/* Headlight DRL strips */}
      <path d="M39 36 Q46 28 53 28" fill="none" stroke="#bae6fd" strokeWidth="2" strokeLinecap="round" opacity="0.82" />
      <path d="M101 36 Q94 28 87 28" fill="none" stroke="#bae6fd" strokeWidth="2" strokeLinecap="round" opacity="0.82" />

      {/* Rear Brake / Taillight Bar (bright glowing red when Parking Brake engaged) */}
      <path
        d="M41 206 Q70 215 99 206"
        fill="none"
        stroke={tesla.parkingBrakeOn ? '#ef4444' : '#7f1d1d'}
        strokeWidth={tesla.parkingBrakeOn ? 3.2 : 1.8}
        strokeLinecap="round"
        filter={tesla.parkingBrakeOn ? `url(#chassisGlow-${uid})` : undefined}
        className={tesla.parkingBrakeOn ? 'anim-soft-pulse' : undefined}
      />
    </svg>
  );
}

export function TeslaPopup({
  open,
  onClose,
  tesla,
  teslaConfig,
  demoMode,
  onAction,
}: TeslaPopupProps) {
  const isCharging = tesla.chargingState === 'Charging';
  const mappedEntityList = [
    teslaConfig.battery_soc,
    teslaConfig.range,
    teslaConfig.charger_connected,
    teslaConfig.charging_state,
    teslaConfig.charging_power,
    teslaConfig.energy_added,
    teslaConfig.parking_brake,
    teslaConfig.time_to_full,
    teslaConfig.charging_rate,
    teslaConfig.tpms_front_left,
    teslaConfig.tpms_front_right,
    teslaConfig.tpms_rear_left,
    teslaConfig.tpms_rear_right,
  ].filter(Boolean);
  const mappedEntities = mappedEntityList.join('\n');

  const renderWheelCard = (label: string, pos: string, bar: number) => {
    const st = tpmsStatus(bar);
    return (
      <div className={`tpms-wheel-card ${st}`}>
        <span className="tpms-wheel-pos">{pos}</span>
        <span className="tpms-wheel-val">{bar.toFixed(1)} <small>bar</small></span>
        <span className="tpms-wheel-label">
          {st === 'crit' ? 'Low!' : st === 'warn' ? 'Check' : label}
        </span>
      </div>
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Tesla ${tesla.name}`}
      subtitle={`${tesla.subtitle} • ESP32 Live Telemetry`}
      wide
    >
      {/* Top-Down Chassis with Illuminated Skateboard HV Battery & 4-Wheel TPMS */}
      <div className={`tesla-chassis-stage ${isCharging ? 'is-charging' : ''}`}>
        <div className="tpms-side-col">
          {renderWheelCard('Front Left', 'FL', tesla.tpms.fl)}
          {renderWheelCard('Rear Left', 'RL', tesla.tpms.rl)}
        </div>

        <div className="tesla-chassis-center">
          <TeslaChassisTpmsSvg tesla={tesla} />
        </div>

        <div className="tpms-side-col">
          {renderWheelCard('Front Right', 'FR', tesla.tpms.fr)}
          {renderWheelCard('Rear Right', 'RR', tesla.tpms.rr)}
        </div>
      </div>

      {/* Live ESP32 Telemetry KPIs */}
      <div className="kpi-grid-2">
        <div className="kpi-tile">
          <span className="kpi-label">Charger Status</span>
          <span
            className="kpi-value"
            style={{ fontSize: '1.05rem', color: tesla.chargerConnected ? '#34d399' : '#94a3b8' }}
          >
            {tesla.chargerConnected ? 'Plugged In' : 'Unplugged'}
          </span>
          <span className="control-sub">{tesla.chargingState}</span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label">Charger Power &amp; Rate</span>
          <span
            className="kpi-value"
            style={{ fontSize: '1.05rem', color: isCharging ? '#34d399' : '#f8fafc' }}
          >
            {tesla.chargingPowerKw.toFixed(1)} kW
            {tesla.chargingRateKmh !== null ? ` • ${Math.round(tesla.chargingRateKmh)} km/h` : ''}
          </span>
          <span className="control-sub">
            Battery {Math.round(tesla.batterySoc)}%
            {tesla.rangeKm !== null ? ` • ${Math.round(tesla.rangeKm)} km` : ''}
          </span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label">Energy Added / Time to Full</span>
          <span className="kpi-value" style={{ fontSize: '1.05rem', color: '#6ee7b7' }}>
            +{tesla.energyAddedKwh.toFixed(2)} kWh
            {tesla.timeToFullHours !== null ? ` • ${tesla.timeToFullHours.toFixed(1)} h` : ''}
          </span>
          <span className="control-sub">Current Session</span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label">Parking Brake</span>
          <span
            className="kpi-value"
            style={{ fontSize: '1.05rem', color: tesla.parkingBrakeOn ? '#fca5a5' : '#93c5fd' }}
          >
            {tesla.parkingBrakeOn ? 'Engaged (P)' : 'Released'}
          </span>
          <span className="control-sub">{tesla.parkingBrakeOn ? 'Tail LEDs On' : 'Drive Ready'}</span>
        </div>
      </div>

      {demoMode && (
        <div className="kpi-grid-2">
          <button
            type="button"
            className={`pill-btn ${tesla.chargerConnected ? 'active' : ''}`}
            onClick={() => onAction({ toggleChargerConnected: true })}
          >
            {tesla.chargerConnected ? 'Unplug Charger' : 'Plug In Charger'}
          </button>
          <button
            type="button"
            className={`pill-btn ${isCharging ? 'active' : ''}`}
            onClick={() => onAction({ toggleCharging: true })}
          >
            {isCharging ? 'Stop Charge' : 'Start Charge'}
          </button>
          <button
            type="button"
            className={`pill-btn ${tesla.parkingBrakeOn ? 'active' : ''}`}
            onClick={() => onAction({ toggleParkingBrake: true })}
          >
            Toggle Brake (P)
          </button>
          <button
            type="button"
            className={`pill-btn ${tesla.tpms.rl < 2.4 ? 'active' : ''}`}
            onClick={() => onAction({ toggleLowTireDemo: true })}
          >
            {tesla.tpms.rl < 2.4 ? 'Restore RL Tire' : 'Simulate Low Tire (RL)'}
          </button>
        </div>
      )}

      <div className="popup-section">
        <div className="popup-label-row">
          <span>Mapped ESP32 Entities ({mappedEntityList.length})</span>
        </div>
        <pre className="config-code-box" style={{ maxHeight: 165 }}>{mappedEntities}</pre>
      </div>
    </Modal>
  );
}
