import { Power } from 'lucide-react';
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

  return (
    <Modal
      open={Boolean(light)}
      onClose={onClose}
      title={light?.name || 'Light'}
      subtitle={light ? `Entity: ${light.entity_id}` : undefined}
    >
      {light && (
        <>
          <div
            className="switch-hero-preview"
            style={{
              background: light.isOn
                ? `radial-gradient(circle at 50% 45%, color-mix(in srgb, ${color} 28%, transparent), rgba(15, 23, 42, 0.35) 70%)`
                : undefined,
            }}
          >
            <RealisticLightIcon icon={light.icon} isOn={light.isOn} color={color} size={86} />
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
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 3, padding: '10px 12px' }}
                    onClick={() => onToggleSubLight(sub.id)}
                  >
                    <span style={{ fontWeight: 600 }}>{sub.name}</span>
                    <span style={{ fontSize: '0.67rem', opacity: 0.8, fontFamily: 'var(--font-mono)' }}>
                      {sub.isOn ? 'ON' : 'OFF'}
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          <div className="popup-section">
            <div className="popup-label-row">
              <span>Brightness</span>
              <span className="popup-value-mono">{light.isOn ? `${light.brightness}%` : 'Off'}</span>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              value={light.brightness}
              className="range-slider"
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
            <div className="popup-section">
              <div className="popup-label-row">
                <span>Color Temperature</span>
                <span className="popup-value-mono">{light.colorTempKelvin} K</span>
              </div>
              <input
                type="range"
                min={2200}
                max={6500}
                step={100}
                value={light.colorTempKelvin}
                className="range-slider kelvin-track"
                aria-label="Color temperature"
                onChange={(e) => onUpdate({ isOn: true, colorTempKelvin: Number(e.target.value) })}
              />
            </div>
          )}

          <div className="popup-section">
            <div className="popup-label-row">
              <span>Quick Presets</span>
            </div>
            <div className="preset-grid">
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                className="pill-btn"
                onClick={() =>
                  onUpdate({
                    isOn: true,
                    brightness: 35,
                    colorTempKelvin: 2500,
                    rgb: [255, 168, 92],
                  })
                }
              >
                Relax
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                className="pill-btn"
                onClick={() =>
                  onUpdate({
                    isOn: true,
                    brightness: 95,
                    colorTempKelvin: 5200,
                    rgb: [232, 244, 255],
                  })
                }
              >
                Focus
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                className="pill-btn"
                onClick={() =>
                  onUpdate({
                    isOn: true,
                    brightness: 15,
                    colorTempKelvin: 2200,
                    rgb: [255, 120, 72],
                  })
                }
              >
                Night
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                className="pill-btn"
                onClick={() =>
                  onUpdate({
                    isOn: true,
                    brightness: 82,
                    colorTempKelvin: 4200,
                    rgb: [56, 189, 248],
                  })
                }
              >
                Vibrant
              </motion.button>
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}
