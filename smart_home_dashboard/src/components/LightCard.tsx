import { memo, useRef } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { motion } from 'motion/react';
import { LightState } from '../types';
import { LiquidCard } from './LiquidCard';
import { RealisticLightIcon } from './RealisticIcons';

export function kelvinToRgbCss(kelvin: number): string {
  const k = Math.max(2000, Math.min(6500, kelvin));
  const t = (k - 2000) / 4500;
  const r = Math.round(255 - t * 35);
  const g = Math.round(166 + t * 72);
  const b = Math.round(92 + t * 163);
  return `rgb(${r}, ${g}, ${b})`;
}

export function getLightColorCss(light: LightState): string {
  if (light.type === 'rgb') {
    return `rgb(${light.rgb[0]}, ${light.rgb[1]}, ${light.rgb[2]})`;
  }
  return kelvinToRgbCss(light.colorTempKelvin);
}

interface LightCardProps {
  light: LightState;
  index: number;
  onToggle: (id: string) => void;
  onSetBrightness: (id: string, brightness: number) => void;
  onOpenDetails: (id: string) => void;
}

export const LightCard = memo(function LightCard({ light, index, onToggle, onSetBrightness, onOpenDetails }: LightCardProps) {
  const longPressTimer = useRef<number | null>(null);
  const longPressed = useRef(false);
  const dragStartRef = useRef<{ x: number; y: number; active: boolean } | null>(null);
  const draggedRef = useRef(false);

  const color = getLightColorCss(light);

  const clearTimer = () => {
    if (longPressTimer.current !== null) {
      window.clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const activeSubs = light.subLights ? light.subLights.filter((s) => s.isOn).length : 0;
  const subLabel = light.isOn
    ? light.subLights
      ? `${light.brightness}% • ${activeSubs}/${light.subLights.length}`
      : `${light.brightness}%`
    : 'Off';

  return (
    <LiquidCard
      id={`light-card-${light.id}`}
      className={`control-card light-tile ${light.isOn ? 'is-on' : ''}`}
      interactive
      delay={0.18 + index * 0.03}
      role="button"
      tabIndex={0}
      aria-pressed={light.isOn}
      aria-label={`${light.name}, ${light.isOn ? `on at ${light.brightness}%` : 'off'}`}
      onClick={() => {
        if (longPressed.current || draggedRef.current) {
          longPressed.current = false;
          draggedRef.current = false;
          return;
        }
        onToggle(light.id);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggle(light.id);
        }
      }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        longPressed.current = false;
        draggedRef.current = false;
        dragStartRef.current = { x: e.clientX, y: e.clientY, active: true };
        longPressTimer.current = window.setTimeout(() => {
          if (!draggedRef.current) {
            longPressed.current = true;
            onOpenDetails(light.id);
          }
        }, 520);
      }}
      onPointerMove={(e) => {
        const start = dragStartRef.current;
        if (!start || !start.active) return;
        const dx = Math.abs(e.clientX - start.x);
        const dy = Math.abs(e.clientY - start.y);
        if (!draggedRef.current && dx > 12 && dx > dy * 1.3) {
          draggedRef.current = true;
          clearTimer();
        }
        if (draggedRef.current) {
          const rect = e.currentTarget.getBoundingClientRect();
          const pct = Math.max(5, Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
          onSetBrightness(light.id, pct);
        }
      }}
      onPointerUp={() => {
        clearTimer();
        if (dragStartRef.current) dragStartRef.current.active = false;
      }}
      onPointerLeave={() => {
        clearTimer();
        if (dragStartRef.current) dragStartRef.current.active = false;
      }}
      onPointerCancel={() => {
        clearTimer();
        if (dragStartRef.current) dragStartRef.current.active = false;
      }}
    >
      {/* Liquid Glass Dimmer Background Wash */}
      <motion.div
        className="light-liquid-fill"
        aria-hidden="true"
        animate={{
          width: light.isOn ? `${light.brightness}%` : '0%',
          opacity: light.isOn ? 1 : 0,
        }}
        transition={{ type: 'spring', stiffness: 280, damping: 30 }}
        style={{
          background: `linear-gradient(90deg, color-mix(in srgb, ${color} 18%, transparent) 0%, color-mix(in srgb, ${color} 28%, transparent) 88%, color-mix(in srgb, ${color} 38%, transparent) 100%)`,
          borderRight: light.isOn ? `1px solid color-mix(in srgb, ${color} 42%, transparent)` : 'none',
        }}
      />

      <div className="tile-row-layout">
        <div
          className="control-icon-wrap"
          style={light.isOn ? { boxShadow: `0 0 26px -5px ${color}` } : undefined}
        >
          <RealisticLightIcon icon={light.icon} isOn={light.isOn} color={color} size={42} />
        </div>

        <div className="tile-info-col">
          <span className="control-name">{light.name}</span>
          <div className="control-state-row">
            <span className="control-sub">{subLabel}</span>
            <span
              className="control-mini-pill"
              style={
                light.isOn
                  ? { background: color, boxShadow: `0 0 9px ${color}` }
                  : undefined
              }
            />
          </div>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.86 }}
          className="details-btn"
          aria-label={`${light.name} settings`}
          onClick={(e) => {
            e.stopPropagation();
            clearTimer();
            onOpenDetails(light.id);
          }}
        >
          <SlidersHorizontal size={14} />
        </motion.button>
      </div>
    </LiquidCard>
  );
});
