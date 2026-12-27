import { CSSProperties, memo } from 'react';
import { SunState } from '../types';

interface SolarSkyBackdropProps {
  sun: SunState;
  hasAlert: boolean;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export const SolarSkyBackdrop = memo(function SolarSkyBackdrop({ sun, hasAlert }: SolarSkyBackdropProps) {
  const { elevation, azimuth, phase } = sun;

  // Map azimuth 70°..290° linearly to 10%..90%, clamped to 8%..92%
  const sunX = clamp(10 + ((azimuth - 70) / 220) * 80, 8, 92);

  // Map elevation: above horizon 0°..55° -> 76%..10%; below horizon 0°..-14° -> 78%..94%
  const sunY =
    elevation >= 0
      ? clamp(76 - (elevation / 55) * 66, 8, 78)
      : clamp(78 + (Math.abs(elevation) / 14) * 16, 78, 94);

  // Subtle solar glow opacity: 0 below -14°, peaks around horizon/golden hour, 0.78 at midday
  let sunGlowOpacity = 0;
  if (elevation > -14) {
    if (elevation < 0) {
      sunGlowOpacity = ((elevation + 14) / 14) * 0.55;
    } else if (elevation <= 12) {
      sunGlowOpacity = 0.55 + (elevation / 12) * 0.35;
    } else {
      sunGlowOpacity = clamp(0.9 - ((elevation - 12) / 43) * 0.12, 0.78, 0.9);
    }
  }

  // Horizon warmth peaks around -8°..+12° (sunrise / golden hour / twilight), fades at midday & deep night
  let horizonOpacity = 0;
  if (elevation > -14 && elevation < 36) {
    if (elevation <= 2) {
      horizonOpacity = clamp(((elevation + 14) / 16) * 0.9, 0, 0.9);
    } else {
      horizonOpacity = clamp(0.9 - ((elevation - 2) / 34) * 0.75, 0.15, 0.9);
    }
  }

  // Stars appear softly when sun drops below -3°
  const starsOpacity =
    elevation >= -3 ? 0 : clamp(((-3 - elevation) / 11) * 0.38, 0, 0.38);

  const style = {
    '--sun-x': `${sunX.toFixed(1)}%`,
    '--sun-y': `${sunY.toFixed(1)}%`,
    '--sun-glow-opacity': sunGlowOpacity.toFixed(2),
    '--horizon-opacity': horizonOpacity.toFixed(2),
    '--stars-opacity': starsOpacity.toFixed(2),
  } as CSSProperties;

  return (
    <div
      className={`app-backdrop sky-phase-${phase} ${hasAlert ? 'ambient-alert' : ''}`}
      style={style}
      aria-hidden="true"
    >
      <div className="sky-gradient-layer" />
      <div className="solar-stars-layer" />
      <div className="solar-position-glow" />
      <div className="solar-horizon-glow" />
      <div className="ambient-orb orb-1" />
      <div className="ambient-orb orb-2" />
      <div className="ambient-orb orb-3" />
    </div>
  );
});
