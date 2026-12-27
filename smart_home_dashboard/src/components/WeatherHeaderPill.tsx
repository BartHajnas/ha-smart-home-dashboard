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
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Local Weather"
      subtitle={`Entity: ${weather.entityId}`}
    >
      <div className="weather-popup-hero">
        <RealisticWeatherIcon condition={weather.condition} size={86} />
        <div className="moon-popup-info">
          <span className="weather-popup-temp">{weather.tempC.toFixed(1)}°C</span>
          <span className="moon-popup-stage">{weather.label}</span>
        </div>
      </div>

      <div className="kpi-grid-3">
        <div className="kpi-tile">
          <span className="kpi-label"><Droplets size={11} /> Humidity</span>
          <span className="kpi-value">{weather.humidity !== null ? `${weather.humidity}%` : '—'}</span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label"><Wind size={11} /> Wind</span>
          <span className="kpi-value">{weather.windSpeedKmh !== null ? `${weather.windSpeedKmh} km/h` : '—'}</span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label"><Gauge size={11} /> Pressure</span>
          <span className="kpi-value">{weather.pressureHpa !== null ? `${weather.pressureHpa} hPa` : '—'}</span>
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
