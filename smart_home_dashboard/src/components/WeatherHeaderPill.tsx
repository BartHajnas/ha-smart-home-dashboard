import { memo, useId } from 'react';
import { Cloud, Droplets, Gauge, Wind } from 'lucide-react';
import { motion } from 'motion/react';
import { WeatherCondition, WeatherState } from '../types';
import { WEATHER_META } from '../services/demoSimulator';
import { Modal } from './Modal';

export function RealisticWeatherIcon({
  condition,
  size = 30,
}: {
  condition: WeatherCondition;
  size?: number;
}) {
  const uid = useId().replace(/:/g, '');
  const hasSun = condition === 'sunny' || condition === 'partlycloudy';
  const hasMoon = condition === 'clear-night';
  const hasCloud =
    condition === 'partlycloudy' ||
    condition === 'cloudy' ||
    condition === 'rainy' ||
    condition === 'pouring' ||
    condition === 'snowy' ||
    condition === 'lightning' ||
    condition === 'fog';
  const hasRain = condition === 'rainy' || condition === 'pouring';
  const hasSnow = condition === 'snowy';
  const hasBolt = condition === 'lightning';

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={`sunCore-${uid}`} cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#f59e0b" />
        </radialGradient>
        <linearGradient id={`cloudGrad-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="55%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
      </defs>

      {hasSun && (
        <g transform={condition === 'partlycloudy' ? 'translate(-6, -4) scale(0.76)' : undefined}>
          <g className="weather-ray-spin" style={{ transformOrigin: '24px 24px', transformBox: 'view-box' }}>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="24"
                y1="6.5"
                x2="24"
                y2="10.5"
                stroke="#fde047"
                strokeWidth="2.2"
                strokeLinecap="round"
                transform={`rotate(${deg} 24 24)`}
              />
            ))}
          </g>
          <circle cx="24" cy="24" r="9.2" fill={`url(#sunCore-${uid})`} />
        </g>
      )}

      {hasMoon && (
        <g>
          <circle cx="11" cy="14" r="1.2" fill="#fef08a" className="moon-star-1" />
          <circle cx="37" cy="13" r="1.1" fill="#e0f2fe" className="moon-star-2" />
          <path
            d="M27.5 11.5 C20.5 12 15.5 17.8 15.5 24.5 C15.5 31.8 21.4 37.5 28.6 37.5 C32.3 37.5 35.6 36 38 33.5 C32.5 34 27 29.8 26.8 24 C26.6 18.8 29.5 14.2 33.8 12.2 C31.8 11.6 29.7 11.4 27.5 11.5 Z"
            fill="#fde68a"
          />
        </g>
      )}

      {condition === 'windy' && (
        <g stroke="#93c5fd" strokeWidth="2.4" strokeLinecap="round" fill="none">
          <path d="M8 19 H31 C35 19 37 16.5 37 14 C37 11.5 35 10 32.5 10 C30.5 10 29 11.4 29 13" />
          <path d="M6 26 H36 C39.5 26 42 28.2 42 31 C42 33.8 39.5 35.5 37 35.5 C34.5 35.5 33 34 33 32.2" />
          <path d="M11 33 H25" opacity="0.72" />
        </g>
      )}

      {hasCloud && (
        <g transform={hasRain || hasSnow || hasBolt ? 'translate(0, -3)' : undefined}>
          <path
            d="M15.5 34 H34.5 C38.5 34 41.5 31 41.5 27.2 C41.5 23.6 38.8 20.7 35.2 20.4 C34.2 15.2 29.6 11.5 24 11.5 C18.2 11.5 13.4 15.6 12.6 21.1 C9.5 21.8 7.2 24.5 7.2 27.8 C7.2 31.3 10.1 34 15.5 34 Z"
            fill={`url(#cloudGrad-${uid})`}
            stroke="rgba(255, 255, 255, 0.35)"
            strokeWidth="0.9"
          />
        </g>
      )}

      {hasRain && (
        <g stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round">
          <line x1="16" y1="34" x2="14" y2="41" className="weather-rain-1" />
          <line x1="24" y1="34" x2="22" y2="42" className="weather-rain-2" />
          <line x1="32" y1="34" x2="30" y2="41" className="weather-rain-3" />
          {condition === 'pouring' && (
            <line x1="20" y1="35" x2="18" y2="43" className="weather-rain-2" opacity="0.8" />
          )}
        </g>
      )}

      {hasSnow && (
        <g fill="#e0f2fe">
          <circle cx="16" cy="37" r="1.8" className="weather-snow-1" />
          <circle cx="24" cy="39" r="1.9" className="weather-snow-2" />
          <circle cx="32" cy="37" r="1.7" className="weather-snow-3" />
        </g>
      )}

      {hasBolt && (
        <path
          d="M25.5 28.5 L20 36.2 H24 L22.2 42.5 L29 34.4 H24.8 Z"
          fill="#fde047"
          className="anim-soft-pulse"
        />
      )}

      {condition === 'fog' && (
        <g stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" opacity="0.75">
          <line x1="10" y1="37" x2="38" y2="37" />
          <line x1="14" y1="41.5" x2="34" y2="41.5" />
        </g>
      )}
    </svg>
  );
}

interface WeatherHeaderPillProps {
  weather: WeatherState;
  onClick: () => void;
}

export const WeatherHeaderPill = memo(function WeatherHeaderPill({ weather, onClick }: WeatherHeaderPillProps) {
  return (
    <motion.button
      type="button"
      id="weather-header-pill"
      whileTap={{ scale: 0.96 }}
      className="weather-header-pill"
      onClick={onClick}
      aria-label={`Weather ${weather.label}, ${weather.tempC.toFixed(1)} degrees Celsius`}
    >
      <span className="moon-pill-icon-wrap">
        <RealisticWeatherIcon condition={weather.condition} size={30} />
      </span>
      <div className="moon-pill-text">
        <span className="weather-pill-temp">{weather.tempC.toFixed(1)}°C</span>
        <span className="moon-pill-phase">{weather.label}</span>
      </div>
    </motion.button>
  );
});

interface WeatherPopupProps {
  open: boolean;
  onClose: () => void;
  weather: WeatherState;
  demoMode: boolean;
  onSelectDemoCondition: (condition?: WeatherCondition) => void;
}

const DEMO_CONDITIONS: WeatherCondition[] = [
  'sunny',
  'partlycloudy',
  'cloudy',
  'rainy',
  'snowy',
  'lightning',
  'clear-night',
  'windy',
];

export function WeatherPopup({
  open,
  onClose,
  weather,
  demoMode,
  onSelectDemoCondition,
}: WeatherPopupProps) {
  const hum = weather.humidity;
  const humR = 16;
  const humCirc = 2 * Math.PI * humR;
  const humOffset = hum !== null ? humCirc * (1 - Math.max(0, Math.min(100, hum)) / 100) : humCirc;
  const humLabel = hum === null ? '—' : hum < 35 ? 'Dry' : hum <= 65 ? 'Ideal' : 'Humid';

  const wind = weather.windSpeedKmh;
  const windLabel = wind === null ? '—' : wind < 8 ? 'Calm' : wind < 22 ? 'Breeze' : wind < 40 ? 'Windy' : 'Gusty';
  const windAngle = wind !== null ? Math.min(150, -90 + (wind / 60) * 240) : -90;

  const press = weather.pressureHpa;
  const pressRatio = press !== null ? Math.max(0, Math.min(1, (press - 970) / 80)) : 0.5;
  const pressAngle = -75 + pressRatio * 150;
  const pressLabel = press === null ? '—' : press < 1005 ? 'Low' : press <= 1022 ? 'Normal' : 'High';

  const dewPoint = hum !== null ? (weather.tempC - (100 - hum) / 5).toFixed(1) : null;
  const isRain = weather.condition === 'rainy' || weather.condition === 'pouring' || weather.condition === 'lightning';
  const isSnow = weather.condition === 'snowy';
  const isNight = weather.condition === 'clear-night';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Local Weather"
      subtitle={`Entity: ${weather.entityId}`}
      accent="#38bdf8"
      icon={<Cloud size={18} />}
      badge={<span className="popup-badge info">{weather.label}</span>}
    >
      <div className={`weather-hero-canvas cond-${weather.condition}`}>
        {isRain && <div className="weather-rain-layer" aria-hidden="true" />}
        {isSnow && <div className="weather-snow-layer" aria-hidden="true" />}
        {isNight && <div className="weather-stars-layer" aria-hidden="true" />}

        <div style={{ display: 'flex', alignItems: 'center', gap: 18, position: 'relative', zIndex: 1 }}>
          <RealisticWeatherIcon condition={weather.condition} size={88} />
          <div className="moon-popup-info">
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '2.8rem', fontWeight: 700, lineHeight: 1, color: '#ffffff', letterSpacing: '-0.03em' }}>
              {weather.tempC.toFixed(1)}°
            </span>
            <span className="moon-popup-stage" style={{ marginTop: 4 }}>{weather.label}</span>
            {dewPoint !== null && (
              <span className="control-sub" style={{ marginTop: 2 }}>Dew Point {dewPoint}°C</span>
            )}
          </div>
        </div>
      </div>

      <div className="kpi-grid-3">
        {/* 1. Humidity Circular Gauge */}
        <div className="kpi-tile" style={{ alignItems: 'center', textAlign: 'center' }}>
          <span className="kpi-label"><Droplets size={11} color="#38bdf8" /> Humidity</span>
          <div style={{ position: 'relative', width: 46, height: 46, display: 'grid', placeItems: 'center', margin: '4px 0 2px' }}>
            <svg viewBox="0 0 42 42" width="44" height="44" aria-hidden="true">
              <circle cx="21" cy="21" r={humR} fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="4" />
              <circle
                cx="21"
                cy="21"
                r={humR}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={humCirc}
                strokeDashoffset={humOffset}
                transform="rotate(-90 21 21)"
                style={{ transition: 'stroke-dashoffset 400ms ease' }}
              />
            </svg>
            <span style={{ position: 'absolute', fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 700, color: '#ffffff' }}>
              {hum !== null ? `${hum}%` : '—'}
            </span>
          </div>
          <span className="control-sub">{humLabel}</span>
        </div>

        {/* 2. Wind Compass */}
        <div className="kpi-tile" style={{ alignItems: 'center', textAlign: 'center' }}>
          <span className="kpi-label"><Wind size={11} color="#93c5fd" /> Wind</span>
          <svg viewBox="0 0 44 44" width="44" height="44" style={{ margin: '4px 0 2px' }} aria-hidden="true">
            <circle cx="22" cy="22" r="17" fill="none" stroke="rgba(147,197,253,0.22)" strokeWidth="1.5" strokeDasharray="2 3" />
            <text x="22" y="9" textAnchor="middle" fill="#64748b" fontSize="6" fontFamily="JetBrains Mono, monospace">N</text>
            <g transform={`rotate(${windAngle} 22 22)`} style={{ transition: 'transform 450ms ease' }}>
              <line x1="22" y1="22" x2="22" y2="9" stroke="#93c5fd" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="22" cy="22" r="2.5" fill="#e0f2fe" />
            </g>
          </svg>
          <span className="kpi-value" style={{ fontSize: '0.92rem' }}>
            {wind !== null ? `${wind} km/h` : '—'}
          </span>
          <span className="control-sub">{windLabel}</span>
        </div>

        {/* 3. Analog Barometer */}
        <div className="kpi-tile" style={{ alignItems: 'center', textAlign: 'center' }}>
          <span className="kpi-label"><Gauge size={11} color="#34d399" /> Barometer</span>
          <svg viewBox="0 0 54 34" width="52" height="34" style={{ margin: '6px 0 4px' }} aria-hidden="true">
            <path d="M 7 29 A 20 20 0 0 1 47 29" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4" strokeLinecap="round" />
            <path d="M 17 11 A 20 20 0 0 1 37 11" fill="none" stroke="rgba(52,211,153,0.35)" strokeWidth="4" strokeLinecap="round" />
            <g transform={`rotate(${pressAngle} 27 29)`} style={{ transition: 'transform 450ms ease' }}>
              <line x1="27" y1="29" x2="27" y2="12" stroke="#34d399" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="27" cy="29" r="2.8" fill="#a7f3d0" />
            </g>
          </svg>
          <span className="kpi-value" style={{ fontSize: '0.92rem' }}>
            {press !== null ? `${press} hPa` : '—'}
          </span>
          <span className="control-sub">{pressLabel}</span>
        </div>
      </div>

      {demoMode && (
        <div className="popup-section">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span className="popup-section-label">Preview Weather Conditions (Demo)</span>
            <button
              type="button"
              className="mini-action-btn"
              onClick={() => onSelectDemoCondition()}
            >
              <Cloud size={13} /> Next
            </button>
          </div>
          <div className="moon-phase-grid">
            {DEMO_CONDITIONS.map((cond) => (
              <button
                key={cond}
                type="button"
                className={`moon-phase-chip ${weather.condition === cond ? 'active' : ''}`}
                onClick={() => onSelectDemoCondition(cond)}
              >
                <RealisticWeatherIcon condition={cond} size={24} />
                <span>{WEATHER_META[cond].label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}
