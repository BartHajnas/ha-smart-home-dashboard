import { memo, useRef } from 'react';
import { Battery, BatteryCharging, SlidersHorizontal } from 'lucide-react';
import { motion } from 'motion/react';
import { SwitchIconType, SwitchState } from '../types';
import { LiquidCard } from './LiquidCard';
import { RealisticSwitchIcon } from './RealisticIcons';

export function getSwitchAccent(icon: SwitchIconType): string {
  if (icon === 'lava') return '#fb7185';
  if (icon === 'pump') return '#2dd4bf';
  if (icon === 'fan') return '#38bdf8';
  if (icon === 'charger') return '#34d399';
  if (icon === 'tv') return '#38bdf8';
  return '#a3e635';
}

interface SwitchCardProps {
  item: SwitchState;
  index: number;
  onToggle: (id: string) => void;
  onOpenDetails: (id: string) => void;
}

export const SwitchCard = memo(function SwitchCard({ item, index, onToggle, onOpenDetails }: SwitchCardProps) {
  const longPressTimer = useRef<number | null>(null);
  const longPressed = useRef(false);
  const accent = getSwitchAccent(item.icon);

  const startPress = () => {
    longPressed.current = false;
    longPressTimer.current = window.setTimeout(() => {
      longPressed.current = true;
      onOpenDetails(item.id);
    }, 520);
  };

  const clearPress = () => {
    if (longPressTimer.current !== null) {
      window.clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  return (
    <LiquidCard
      id={`switch-card-${item.id}`}
      className={`control-card device-tile ${item.isOn ? 'is-on' : ''}`}
      interactive
      delay={0.24 + index * 0.03}
      role="button"
      tabIndex={0}
      aria-pressed={item.isOn}
      aria-label={`${item.name}, ${item.isOn ? 'active' : 'off'}`}
      onClick={() => {
        if (longPressed.current) {
          longPressed.current = false;
          return;
        }
        onToggle(item.id);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggle(item.id);
        }
      }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        startPress();
      }}
      onPointerUp={clearPress}
      onPointerLeave={clearPress}
      onPointerCancel={clearPress}
    >
      <div
        className="control-card-glow"
        style={{
          background: `radial-gradient(circle at 18% 50%, ${accent}, transparent 72%)`,
          opacity: item.isOn ? 0.28 : 0,
        }}
      />

      <div className="tile-row-layout">
        <div
          className="control-icon-wrap"
          style={item.isOn ? { boxShadow: `0 0 26px -5px ${accent}` } : undefined}
        >
          <RealisticSwitchIcon icon={item.icon} isOn={item.isOn} size={42} />
        </div>

        <div className="tile-info-col">
          <span className="control-name">{item.name}</span>
          <div className="control-state-row">
            <span className="control-sub">{item.isOn ? 'Running' : 'Standby'}</span>
            <span
              className="control-mini-pill"
              style={
                item.isOn
                  ? { background: accent, boxShadow: `0 0 9px ${accent}` }
                  : undefined
              }
            />
          </div>
          {(item.batteryLevel !== undefined || item.batteryState !== undefined) && (
            <div className="control-state-row">
              <span
                className="control-sub"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  color: item.isCharging ? accent : undefined,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {item.isCharging ? <BatteryCharging size={12} /> : <Battery size={12} />}
                {item.batteryLevel !== null && item.batteryLevel !== undefined ? `${item.batteryLevel}%` : '—'}
                {item.batteryState ? ` · ${item.batteryState}` : ''}
              </span>
            </div>
          )}
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.86 }}
          className="details-btn"
          aria-label={`${item.name} details`}
          onClick={(e) => {
            e.stopPropagation();
            clearPress();
            onOpenDetails(item.id);
          }}
        >
          <SlidersHorizontal size={14} />
        </motion.button>
      </div>
    </LiquidCard>
  );
});
