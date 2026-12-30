import { Lightbulb, Power } from 'lucide-react';
import { motion } from 'motion/react';
import { LightState } from '../types';
import { Modal } from './Modal';
import { getLightColorCss } from './LightCard';
import { RealisticLightIcon } from './RealisticIcons';

const RGB_SWATCHES: [number, number, number][] = [
  [56, 189, 248],
  [255, 180, 102],
  [251, 113, 133],
  [52, 211, 153],
  [250, 204, 21],
  [241, 245, 249],
];

const SCENE_PRESETS: Array<{
  label: string;
  meta: string;
  orb: string;
  brightness: number;
  colorTempKelvin: number;
  rgb: [number, number, number];
}> = [
  { label: 'Relax', meta: '35% • 2500K', orb: '#ffa85c', brightness: 35, colorTempKelvin: 2500, rgb: [255, 168, 92] },
  { label: 'Focus', meta: '95% • 5200K', orb: '#e8f4ff', brightness: 95, colorTempKelvin: 5200, rgb: [232, 244, 255] },
  { label: 'Night', meta: '15% • 2200K', orb: '#ff7848', brightness: 15, colorTempKelvin: 2200, rgb: [255, 120, 72] },
  { label: 'Vibrant', meta: '82% • Cyan', orb: '#38bdf8', brightness: 82, colorTempKelvin: 4200, rgb: [56, 189, 248] },
];

function rgbToHex([r, g, b]: [number, number, number]): string {
  return (
    '#' +
    [r, g, b]
      .map((x) => Math.max(0, Math.min(255, x)).toString(16).padStart(2, '0'))
      .join('')
  );
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16) || 0,
    parseInt(clean.slice(2, 4), 16) || 0,
    parseInt(clean.slice(4, 6), 16) || 0,
  ];
}

interface LightPopupProps {
  light: LightState | null;
  onClose: () => void;
  onUpdate: (patch: Partial<Pick<LightState, 'isOn' | 'brightness' | 'rgb' | 'colorTempKelvin'>>) => void;
  onToggleSubLight?: (subId: string) => void;
}

export function LightPopup({ light, onClose, onUpdate, onToggleSubLight }: LightPopupProps) {
  const color = light ? getLightColorCss(light) : '#94a3b8';
  const kelvinPct = light ? Math.max(0, Math.min(100, ((light.colorTempKelvin - 2200) / (6500 - 2200)) * 100)) : 50;

  return (
    <Modal
      open={Boolean(light)}
      onClose={onClose}
      title={light?.name || 'Light'}
      subtitle={light ? `Entity: ${light.entity_id}` : undefined}
      accent={light?.isOn ? color : '#64748b'}
      icon={<Lightbulb size={18} />}
      badge={
        light ? (
          <span className={`popup-badge ${light.isOn ? 'ok' : 'muted'}`}>
            {light.isOn ? `${light.brightness}% ON` : 'OFF'}
          </span>
        ) : undefined
      }
    >
      {light && (
        <>
          <div
            className="switch-hero-preview"
            style={{
              background: light.isOn
                ? `radial-gradient(circle at 50% 45%, color-mix(in srgb, ${color} 32%, transparent), rgba(15, 23, 42, 0.44) 72%)`
                : undefined,
            }}
          >
            {light.isOn && (
              <div
                className="light-cone-beam"
                aria-hidden="true"
                style={{
                  opacity: Math.max(0.18, (light.brightness / 100) * 0.55),
                  background: `linear-gradient(180deg, color-mix(in srgb, ${color} 38%, transparent), transparent 92%)`,
                }}
              />
            )}
            <div
              style={{
                position: 'relative',
                zIndex: 1,
                width: 102,
                height: 102,
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                border: light.isOn ? `1.5px solid color-mix(in srgb, ${color} 55%, transparent)` : '1px solid rgba(255,255,255,0.08)',
                background: light.isOn ? `radial-gradient(circle, color-mix(in srgb, ${color} 18%, transparent), transparent 70%)` : 'transparent',
              }}
            >
              <RealisticLightIcon icon={light.icon} isOn={light.isOn} color={color} size={82} />
            </div>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            className={`power-toggle-btn ${light.isOn ? 'is-on' : ''}`}
            onClick={() => onUpdate({ isOn: !light.isOn })}
          >
            <Power size={17} />
            {light.isOn ? 'Turn Off' : 'Turn On'}
          </motion.button>

          {light.subLights && light.subLights.length > 0 && onToggleSubLight && (
            <div className="popup-section">
              <div className="popup-label-row">
                <span>Individual Lamps</span>
                <span className="control-sub">Tap to control separately</span>
              </div>
              <div className="kpi-grid-2">
                {light.subLights.map((sub) => (
                  <motion.button
                    key={sub.id}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    className={`pill-btn ${sub.isOn ? 'active' : ''}`}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4, padding: '10px 12px' }}
                    onClick={() => onToggleSubLight(sub.id)}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          background: sub.isOn ? '#34d399' : '#64748b',
                        }}
                      />
                      {sub.name}
                    </span>
                    <span style={{ fontSize: '0.67rem', opacity: 0.8, fontFamily: 'var(--font-mono)' }}>
                      {sub.isOn ? 'ON' : 'OFF'}
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* HomeKit-style Luminous Brightness Slider */}
          <div className="luminous-slider-wrap">
            <div
              className="luminous-slider-fill"
              style={{
                width: `${light.isOn ? Math.max(8, light.brightness) : 0}%`,
                background: `linear-gradient(90deg, color-mix(in srgb, ${color} 48%, transparent), ${color})`,
              }}
            />
            {light.isOn && (
              <div className="luminous-slider-thumb" style={{ left: `${Math.max(8, light.brightness)}%` }} />
            )}
            <span className="luminous-slider-text">Brightness</span>
            <span className="luminous-slider-val">{light.isOn ? `${light.brightness}%` : 'Off'}</span>
            <input
              type="range"
              min={1}
              max={100}
              value={light.brightness}
              className="luminous-slider-input"
              aria-label="Brightness"
              onChange={(e) => onUpdate({ isOn: true, brightness: Number(e.target.value) })}
            />
          </div>

          {light.type === 'rgb' ? (
            <div className="popup-section">
              <div className="popup-label-row">
                <span>Color</span>
                <span className="popup-value-mono">{rgbToHex(light.rgb).toUpperCase()}</span>
              </div>
              <div className="swatch-row">
                {RGB_SWATCHES.map((swatch) => {
                  const isSelected =
                    swatch[0] === light.rgb[0] &&
                    swatch[1] === light.rgb[1] &&
                    swatch[2] === light.rgb[2];
                  return (
                    <motion.button
                      key={swatch.join(',')}
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      aria-label={`Set color RGB ${swatch.join(',')}`}
                      className={`color-swatch ${isSelected ? 'selected' : ''}`}
                      style={{ background: `rgb(${swatch[0]}, ${swatch[1]}, ${swatch[2]})` }}
                      onClick={() => onUpdate({ isOn: true, rgb: swatch })}
                    />
                  );
                })}
                <input
                  type="color"
                  className="color-picker-input"
                  aria-label="Custom color picker"
                  value={rgbToHex(light.rgb)}
                  onChange={(e) => onUpdate({ isOn: true, rgb: hexToRgb(e.target.value) })}
                />
              </div>
            </div>
          ) : (
            <div className="luminous-slider-wrap">
              <div
                className="luminous-slider-track-bg"
                style={{
                  background: 'linear-gradient(90deg, #ff9d47 0%, #fff1d6 55%, #bae6fd 100%)',
                }}
              />
              <div
                className="luminous-slider-fill"
                style={{
                  width: `${Math.max(8, kelvinPct)}%`,
                  background: 'linear-gradient(90deg, rgba(255, 157, 71, 0.55), rgba(186, 230, 253, 0.72))',
                }}
              />
              <div className="luminous-slider-thumb" style={{ left: `${Math.max(8, kelvinPct)}%` }} />
              <span className="luminous-slider-text">Color Temperature</span>
              <span className="luminous-slider-val">{light.colorTempKelvin} K</span>
              <input
                type="range"
                min={2200}
                max={6500}
                step={100}
                value={light.colorTempKelvin}
                className="luminous-slider-input"
                aria-label="Color temperature"
                onChange={(e) => onUpdate({ isOn: true, colorTempKelvin: Number(e.target.value) })}
              />
            </div>
          )}

          <div className="popup-section">
            <div className="popup-label-row">
              <span>Quick Presets</span>
            </div>
            <div className="scene-preset-grid">
              {SCENE_PRESETS.map((preset) => {
                const isActive = light.isOn && Math.abs(light.brightness - preset.brightness) <= 3;
                return (
                  <motion.button
                    key={preset.label}
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    className="scene-preset-card"
                    style={
                      isActive
                        ? { borderColor: preset.orb, background: 'rgba(255,255,255,0.09)' }
                        : undefined
                    }
                    onClick={() =>
                      onUpdate({
                        isOn: true,
                        brightness: preset.brightness,
                        colorTempKelvin: preset.colorTempKelvin,
                        rgb: preset.rgb,
                      })
                    }
                  >
                    <span className="scene-preset-orb" style={{ background: preset.orb }} />
                    <span className="scene-preset-name">{preset.label}</span>
                    <span className="scene-preset-meta">{preset.meta}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}
