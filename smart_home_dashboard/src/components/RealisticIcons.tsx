import { useId } from 'react';
import {
  ApplianceIconType,
  ApplianceStatus,
  GarageDoorState,
  HeatPumpMode,
  LightIconType,
  SwitchIconType,
} from '../types';

/* =========================================================
   REALISTIC ANIMATED LIGHTING ICONS
   ========================================================= */
export function RealisticLightIcon({
  icon,
  isOn,
  color,
  size = 40,
}: {
  icon: LightIconType;
  isOn: boolean;
  color: string;
  size?: number;
}) {
  const uid = useId().replace(/:/g, '');

  if (icon === 'strip') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <defs>
          <linearGradient id={`alu-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="50%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <linearGradient id={`beam-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.62" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`shimmer-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={color} stopOpacity="0.6" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor={color} stopOpacity="0.6" />
          </linearGradient>
          <clipPath id={`stripClip-${uid}`}>
            <rect x="6" y="19" width="36" height="5" rx="2.5" />
          </clipPath>
        </defs>
        {/* Downward ambient light wash */}
        {isOn && (
          <path d="M8 23 L40 23 L45 43 L3 43 Z" fill={`url(#beam-${uid})`} className="anim-soft-pulse" />
        )}
        {/* Aluminum recessed channel */}
        <rect x="4" y="14" width="40" height="7" rx="3" fill={`url(#alu-${uid})`} stroke="rgba(255,255,255,0.22)" strokeWidth="0.8" />
        {/* Frosted diffuser LED strip */}
        <rect
          x="6"
          y="19"
          width="36"
          height="5"
          rx="2.5"
          fill={isOn ? color : '#334155'}
          stroke={isOn ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.1)'}
          strokeWidth="0.7"
        />
        {isOn && (
          <g clipPath={`url(#stripClip-${uid})`}>
            <rect x="-18" y="19" width="24" height="5" fill={`url(#shimmer-${uid})`} className="anim-strip-glide" />
            <circle cx="11" cy="21.5" r="1.4" fill="#ffffff" opacity="0.9" />
            <circle cx="19.5" cy="21.5" r="1.4" fill="#ffffff" opacity="0.9" />
            <circle cx="28.5" cy="21.5" r="1.4" fill="#ffffff" opacity="0.9" />
            <circle cx="37" cy="21.5" r="1.4" fill="#ffffff" opacity="0.9" />
          </g>
        )}
      </svg>
    );
  }

  if (icon === 'hob') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <defs>
          <linearGradient id={`hood-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#cbd5e1" />
            <stop offset="45%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <linearGradient id={`cone-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.6" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {/* Volumetric downlight cones onto induction surface */}
        {isOn && (
          <g className="anim-soft-pulse">
            <path d="M13 19 L21 19 L25 38 L7 38 Z" fill={`url(#cone-${uid})`} />
            <path d="M27 19 L35 19 L41 38 L23 38 Z" fill={`url(#cone-${uid})`} />
          </g>
        )}
        {/* Sleek extractor hood canopy */}
        <path d="M18 6 H30 L32 13 H16 Z" fill={`url(#hood-${uid})`} />
        <path d="M7 13 H41 L43 19 H5 Z" fill={`url(#hood-${uid})`} stroke="rgba(255,255,255,0.25)" strokeWidth="0.8" />
        {/* Dual halogen/LED recessed spots */}
        <ellipse cx="17" cy="19" rx="4" ry="1.4" fill={isOn ? '#ffffff' : '#334155'} />
        <ellipse cx="31" cy="19" rx="4" ry="1.4" fill={isOn ? '#ffffff' : '#334155'} />
        {/* Sleek induction hob plate underneath */}
        <rect x="6" y="36" width="36" height="5" rx="2" fill="#0f172a" stroke={isOn ? color : '#334155'} strokeOpacity={isOn ? 0.5 : 0.6} strokeWidth="1" />
        <ellipse cx="17" cy="38.5" rx="4.5" ry="1" fill={isOn ? color : '#475569'} opacity={isOn ? 0.75 : 0.4} />
        <ellipse cx="31" cy="38.5" rx="4.5" ry="1" fill={isOn ? color : '#475569'} opacity={isOn ? 0.75 : 0.4} />
      </svg>
    );
  }

  if (icon === 'sink') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <defs>
          <linearGradient id={`dome-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="50%" stopColor="#334155" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id={`pbeam-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.65" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {isOn && (
          <path d="M13 24 L35 24 L43 43 L5 43 Z" fill={`url(#pbeam-${uid})`} className="anim-soft-pulse" />
        )}
        {/* Cord */}
        <line x1="24" y1="4" x2="24" y2="13" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round" />
        <rect x="21" y="11" width="6" height="3.5" rx="1.5" fill="#cbd5e1" />
        {/* Designer matte pendant shade */}
        <path
          d="M11 24 C11 16.5 16.5 13 24 13 C31.5 13 37 16.5 37 24 Z"
          fill={`url(#dome-${uid})`}
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="0.9"
        />
        {/* Inner glowing diffuser & bulb */}
        <ellipse cx="24" cy="24" rx="12" ry="2.6" fill={isOn ? color : '#1e293b'} opacity={isOn ? 0.9 : 1} />
        <ellipse cx="24" cy="24.2" rx="5.5" ry="2.2" fill={isOn ? '#ffffff' : '#475569'} />
        {/* Subtle sink counter shimmer when lit */}
        {isOn && (
          <>
            <circle cx="19" cy="36" r="1.2" fill="#ffffff" className="anim-drop-1" />
            <circle cx="29" cy="34" r="1" fill={color} className="anim-drop-2" />
          </>
        )}
      </svg>
    );
  }

  if (icon === 'night') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <defs>
          <radialGradient id={`halo-${uid}`} cx="50%" cy="45%" r="50%">
            <stop offset="0%" stopColor={color} stopOpacity="0.65" />
            <stop offset="60%" stopColor={color} stopOpacity="0.18" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`shade-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isOn ? '#fff7ed' : '#475569'} />
            <stop offset="45%" stopColor={isOn ? color : '#334155'} />
            <stop offset="100%" stopColor={isOn ? '#ea580c' : '#1e293b'} />
          </linearGradient>
          <linearGradient id={`brass-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#78716c" />
            <stop offset="50%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#78716c" />
          </linearGradient>
        </defs>
        {/* Warm breathing ambient room halo */}
        {isOn && <circle cx="24" cy="22" r="21" fill={`url(#halo-${uid})`} className="anim-soft-pulse" />}
        {/* Brass stem & weighted base */}
        <rect x="22.5" y="26" width="3" height="12" fill={`url(#brass-${uid})`} />
        <path d="M15 40 C15 37.8 18.5 36.5 24 36.5 C29.5 36.5 33 37.8 33 40 Z" fill={`url(#brass-${uid})`} />
        {/* Warm linen fabric lampshade */}
        <path
          d="M15 11 H33 L37 27 H11 Z"
          fill={`url(#shade-${uid})`}
          stroke={isOn ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.14)'}
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        {/* Inner glowing filament glow */}
        {isOn && <ellipse cx="24" cy="26.5" rx="10" ry="2.2" fill="#ffffff" opacity="0.85" />}
      </svg>
    );
  }

  // Hallway Main — Architectural recessed flush ceiling luminaire
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <defs>
        <radialGradient id={`ceilAura-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="38%" stopColor={color} stopOpacity="0.55" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`rim-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="50%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
      </defs>
      {isOn && <circle cx="24" cy="24" r="22" fill={`url(#ceilAura-${uid})`} className="anim-soft-pulse" />}
      {/* Outer brushed bezel */}
      <circle cx="24" cy="24" r="14.5" fill={`url(#rim-${uid})`} />
      {/* Recessed acrylic diffuser */}
      <circle
        cx="24"
        cy="24"
        r="11.8"
        fill={isOn ? color : '#1e293b'}
        stroke={isOn ? '#ffffff' : '#334155'}
        strokeWidth="1"
      />
      <circle cx="24" cy="24" r="7.5" fill={isOn ? '#ffffff' : '#334155'} opacity={isOn ? 0.85 : 0.45} />
    </svg>
  );
}

/* =========================================================
   REALISTIC ANIMATED DEVICE / SWITCH ICONS
   ========================================================= */
export function RealisticSwitchIcon({
  icon,
  isOn,
  size = 40,
}: {
  icon: SwitchIconType;
  isOn: boolean;
  size?: number;
}) {
  const uid = useId().replace(/:/g, '');

  // 1. LAVA LAMP — Real metaball-style molten floating wax blobs + brushed chrome cap/base + glass specular
  if (icon === 'lava') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <defs>
          <linearGradient id={`metal-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="32%" stopColor="#e2e8f0" />
            <stop offset="65%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <linearGradient id={`lavaLiquid-${uid}`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor={isOn ? '#9f1239' : '#1e293b'} />
            <stop offset="50%" stopColor={isOn ? '#e11d48' : '#111827'} />
            <stop offset="100%" stopColor={isOn ? '#581c87' : '#0f172a'} />
          </linearGradient>
          <radialGradient id={`lavaGlow-${uid}`} cx="50%" cy="55%" r="50%">
            <stop offset="0%" stopColor="#fb7185" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#f97316" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
          </radialGradient>
          <filter id={`goo-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="1.6" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 14 -6"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
          <clipPath id={`bottle-${uid}`}>
            <path d="M19.5 11 H28.5 L31.5 31 H16.5 Z" />
          </clipPath>
        </defs>

        {/* Warm ambient aura behind lamp */}
        {isOn && <ellipse cx="24" cy="24" rx="18" ry="20" fill={`url(#lavaGlow-${uid})`} className="anim-soft-pulse" />}

        {/* Glass bottle interior */}
        <path
          d="M19.5 11 H28.5 L31.5 31 H16.5 Z"
          fill={`url(#lavaLiquid-${uid})`}
          stroke={isOn ? 'rgba(251, 113, 133, 0.65)' : 'rgba(148, 163, 184, 0.35)'}
          strokeWidth="1"
        />

        {/* Gooey floating molten lava blobs */}
        <g clipPath={`url(#bottle-${uid})`}>
          {isOn ? (
            <g filter={`url(#goo-${uid})`}>
              {/* Base wax reservoir */}
              <ellipse cx="24" cy="31" rx="8" ry="3.5" fill="#fb923c" />
              <circle cx="22" cy="27" r="3.8" fill="#fb7185" className="anim-lava-float-1" />
              <circle cx="26.5" cy="23" r="3.1" fill="#fbbf24" className="anim-lava-float-2" />
              <circle cx="22.5" cy="18" r="2.6" fill="#f97316" className="anim-lava-float-3" />
              <circle cx="26" cy="29" r="3.2" fill="#f43f5e" className="anim-lava-float-4" />
              <circle cx="24" cy="14" r="2.1" fill="#fde047" className="anim-lava-float-2" />
            </g>
          ) : (
            <ellipse cx="24" cy="29.5" rx="6.5" ry="3" fill="#475569" />
          )}
          {/* Crisp curved glass specular reflection */}
          <path d="M20.3 12.5 L18 29.5" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity={isOn ? 0.42 : 0.2} />
        </g>

        {/* Metallic cap */}
        <path d="M21 5 H27 L28.8 11 H19.2 Z" fill={`url(#metal-${uid})`} />
        {/* Metallic tapered base */}
        <path d="M16.5 31 H31.5 L28 36 H20 Z" fill={`url(#metal-${uid})`} />
        <path d="M20 36 H28 L32.5 43 H15.5 Z" fill={`url(#metal-${uid})`} />
      </svg>
    );
  }

  // 2. WATER PUMP — Rotating chrome turbine + dual translucent water waves + rising micro-bubbles
  if (icon === 'fan') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <defs>
          <radialGradient id={`fanAura-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`fanRing-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#cbd5e1" />
            <stop offset="50%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <linearGradient id={`fanBlade-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isOn ? '#e0f2fe' : '#94a3b8'} />
            <stop offset="100%" stopColor={isOn ? '#0284c7' : '#475569'} />
          </linearGradient>
        </defs>

        {isOn && <circle cx="24" cy="24" r="21" fill={`url(#fanAura-${uid})`} className="anim-soft-pulse" />}

        {/* Extractor housing bezel */}
        <circle
          cx="24"
          cy="24"
          r="17"
          fill="#0b1220"
          stroke={isOn ? 'rgba(56, 189, 248, 0.72)' : `url(#fanRing-${uid})`}
          strokeWidth="2.2"
        />
        <circle cx="24" cy="24" r="14" fill="rgba(15, 23, 42, 0.85)" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />

        {/* 5 curved metallic blades */}
        <g className={isOn ? 'anim-spin-fast' : undefined} style={{ transformOrigin: '24px 24px' }}>
          {[0, 72, 144, 216, 288].map((deg) => (
            <path
              key={deg}
              d="M24 24 C21 18, 22 11.5, 28 11.8 C30.8 12, 31.2 15.8, 27.6 19.6 C26.3 21, 25.1 22.5, 24 24 Z"
              fill={`url(#fanBlade-${uid})`}
              opacity={isOn ? 0.94 : 0.68}
              transform={`rotate(${deg} 24 24)`}
            />
          ))}
        </g>

        {/* Center brushed hub */}
        <circle cx="24" cy="24" r="4.2" fill={`url(#fanRing-${uid})`} stroke="rgba(255,255,255,0.28)" strokeWidth="0.8" />
        <circle cx="24" cy="24" r="1.4" fill={isOn ? '#7dd3fc' : '#64748b'} />
      </svg>
    );
  }

  if (icon === 'pump') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <defs>
          <linearGradient id={`steel-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#cbd5e1" />
            <stop offset="50%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <linearGradient id={`aqua-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.95" />
          </linearGradient>
          <radialGradient id={`pumpAura-${uid}`} cx="50%" cy="54%" r="50%">
            <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0" />
          </radialGradient>
          <clipPath id={`chamber-${uid}`}>
            <circle cx="24" cy="26" r="12.5" />
          </clipPath>
        </defs>

        {isOn && <circle cx="24" cy="26" r="20" fill={`url(#pumpAura-${uid})`} className="anim-soft-pulse" />}

        {/* Top outlet pipe & side intake */}
        <rect x="20.5" y="5" width="7" height="9" rx="2" fill={`url(#steel-${uid})`} />
        <rect x="18.5" y="4.5" width="11" height="2.8" rx="1.4" fill="#e2e8f0" />
        <rect x="35" y="22.5" width="8" height="7" rx="2" fill={`url(#steel-${uid})`} />

        {/* Outer stainless chamber ring */}
        <circle cx="24" cy="26" r="15" fill={`url(#steel-${uid})`} />
        <circle cx="24" cy="26" r="12.5" fill="#081320" />

        {/* Interior swirling water & spinning impeller */}
        <g clipPath={`url(#chamber-${uid})`}>
          {/* Back wave */}
          <path
            className={isOn ? 'anim-wave-slow' : undefined}
            d="M4 26 Q 11 21 18 26 T 32 26 T 46 26 T 60 26 V 42 H 4 Z"
            fill={isOn ? '#0ea5e9' : '#334155'}
            opacity="0.55"
          />
          {/* Front bright wave */}
          <path
            className={isOn ? 'anim-wave' : undefined}
            d="M2 27.5 Q 9 23.5 16 27.5 T 30 27.5 T 44 27.5 T 58 27.5 V 42 H 2 Z"
            fill={isOn ? `url(#aqua-${uid})` : '#475569'}
            opacity="0.82"
          />
          {/* Spinning 4-blade metallic impeller */}
          <g
            className={isOn ? 'anim-spin-fast' : undefined}
            style={{ transformOrigin: '24px 26px' }}
          >
            <path d="M24 17.5 C26.5 20.5 26.5 24 24 26 C21.5 24 21.5 20.5 24 17.5 Z" fill="#e2e8f0" opacity="0.85" />
            <path d="M32.5 26 C29.5 28.5 26 28.5 24 26 C26 23.5 29.5 23.5 32.5 26 Z" fill="#e2e8f0" opacity="0.85" />
            <path d="M24 34.5 C21.5 31.5 21.5 28 24 26 C26.5 28 26.5 31.5 24 34.5 Z" fill="#cbd5e1" opacity="0.85" />
            <path d="M15.5 26 C18.5 23.5 22 23.5 24 26 C22 28.5 18.5 28.5 15.5 26 Z" fill="#cbd5e1" opacity="0.85" />
          </g>
          <circle cx="24" cy="26" r="2.6" fill="#ffffff" />
          {/* Rising bubbles */}
          {isOn && (
            <>
              <circle cx="19" cy="28" r="1.4" fill="#cffafe" className="anim-drop-1" />
              <circle cx="28" cy="29" r="1.1" fill="#ecfeff" className="anim-drop-2" />
              <circle cx="23" cy="31" r="1.3" fill="#a5f3fc" className="anim-drop-3" />
            </>
          )}
          {/* Glass dome highlight */}
          <path d="M15 21 C17.5 16.5 22 15 26 15.5" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.35" />
        </g>
      </svg>
    );
  }

  // 3. AROMA DIFFUSER — Warm ceramic & oak wood ultrasonic diffuser with silky curling vapor plumes
  if (icon === 'aroma') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <defs>
          <linearGradient id={`ceramic-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f1f5f9" />
            <stop offset="55%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
          <linearGradient id={`oak-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#78350f" />
            <stop offset="45%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#451a03" />
          </linearGradient>
          <radialGradient id={`aromaGlow-${uid}`} cx="50%" cy="62%" r="50%">
            <stop offset="0%" stopColor="#a3e635" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#a3e635" stopOpacity="0" />
          </radialGradient>
        </defs>

        {isOn && <circle cx="24" cy="28" r="19" fill={`url(#aromaGlow-${uid})`} className="anim-soft-pulse" />}

        {/* Silky multi-plume aromatic mist */}
        {isOn && (
          <g>
            <path d="M24 20 C21 15 27 12 23 5" stroke="#ecfccb" strokeWidth="2.6" strokeLinecap="round" opacity="0.7" className="anim-mist-1" />
            <path d="M19 21 C16 16 20 13 17 8" stroke="#d9f99d" strokeWidth="2.1" strokeLinecap="round" opacity="0.6" className="anim-mist-2" />
            <path d="M29 21 C32 16 28 13 31 8" stroke="#bef264" strokeWidth="2.1" strokeLinecap="round" opacity="0.6" className="anim-mist-3" />
            <circle cx="24" cy="14" r="3" fill="#d9f99d" opacity="0.28" className="anim-mist-2" />
          </g>
        )}

        {/* Frosted ceramic upper dome */}
        <path
          d="M21 20 H27 C31.5 22 35.5 27.5 36 33 H12 C12.5 27.5 16.5 22 21 20 Z"
          fill={`url(#ceramic-${uid})`}
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="0.8"
        />
        {/* Glowing ambient LED ring */}
        <rect
          x="12"
          y="32.5"
          width="24"
          height="2.4"
          rx="1.2"
          fill={isOn ? '#bef264' : '#334155'}
        />
        {/* Warm natural oak base */}
        <path
          d="M12 35 H36 L34.5 40.5 C34 41.8 32.8 42.5 31.5 42.5 H16.5 C15.2 42.5 14 41.8 13.5 40.5 Z"
          fill={`url(#oak-${uid})`}
        />
        {/* Ceramic specular highlight */}
        <path d="M19 23 C16.8 25.5 15.5 28.5 15.2 31" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity="0.5" />
      </svg>
    );
  }

  // 4. CHARGER — Sleek modern wallbox / fast charger with animated cascading emerald energy bars + glowing bolt
  if (icon === 'charger') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <defs>
          <linearGradient id={`box-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="50%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#090d16" />
          </linearGradient>
          <linearGradient id={`bolt-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a7f3d0" />
            <stop offset="50%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <radialGradient id={`chgGlow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </radialGradient>
        </defs>

        {isOn && <circle cx="24" cy="24" r="20" fill={`url(#chgGlow-${uid})`} className="anim-soft-pulse" />}

        {/* Side charging cable curve */}
        <path d="M35 20 C41 20 42 26 40 33 C39 36 37 37 35 37" stroke={isOn ? '#34d399' : '#475569'} strokeWidth="2.4" strokeLinecap="round" fill="none" />

        {/* Wallbox body */}
        <rect
          x="11"
          y="7"
          width="24"
          height="34"
          rx="6"
          fill={`url(#box-${uid})`}
          stroke={isOn ? 'rgba(52, 211, 153, 0.55)' : 'rgba(255, 255, 255, 0.16)'}
          strokeWidth="1.2"
        />
        {/* Inner obsidian glass panel */}
        <rect x="14.5" y="10.5" width="17" height="27" rx="3.5" fill="#060a12" />

        {/* Cascading LED charge bars */}
        <rect x="17.5" y="32.5" width="11" height="2.2" rx="1.1" fill={isOn ? '#10b981' : '#334155'} className={isOn ? 'anim-bar-1' : undefined} />
        <rect x="17.5" y="29" width="11" height="2.2" rx="1.1" fill={isOn ? '#34d399' : '#334155'} className={isOn ? 'anim-bar-2' : undefined} />

        {/* High-energy luminous lightning bolt */}
        <path
          d="M25.2 13 L18.5 21.8 H23 L21.2 27.5 L28 18.6 H23.5 Z"
          fill={isOn ? `url(#bolt-${uid})` : '#475569'}
          className={isOn ? 'anim-soft-pulse' : undefined}
        />
      </svg>
    );
  }

  // 5. TV — Ultra-slim OLED display with glowing cinema Ambilight aura + animated screen sheen
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <defs>
        <linearGradient id={`oled-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <radialGradient id={`ambi-${uid}`} cx="50%" cy="46%" r="55%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.58" />
          <stop offset="65%" stopColor="#0ea5e9" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`stand-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="50%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <clipPath id={`tvScr-${uid}`}>
          <rect x="6" y="11" width="36" height="22" rx="2.5" />
        </clipPath>
      </defs>

      {/* Cinema Ambilight glow */}
      {isOn && <ellipse cx="24" cy="22" rx="22" ry="16" fill={`url(#ambi-${uid})`} className="anim-soft-pulse" />}

      {/* Ultra-slim metallic bezel */}
      <rect
        x="4.5"
        y="9.5"
        width="39"
        height="25"
        rx="3.5"
        fill="#0f172a"
        stroke={isOn ? 'rgba(125, 211, 252, 0.55)' : 'rgba(148, 163, 184, 0.3)'}
        strokeWidth="1.2"
      />
      {/* OLED Screen */}
      <rect x="6" y="11" width="36" height="22" rx="2.5" fill={isOn ? `url(#oled-${uid})` : '#090e17'} opacity={isOn ? 0.85 : 1} />

      <g clipPath={`url(#tvScr-${uid})`}>
        {isOn ? (
          <>
            <ellipse cx="15" cy="25" rx="13" ry="8" fill="#0369a1" opacity="0.6" className="anim-lava-float-2" />
            <ellipse cx="33" cy="18" rx="10" ry="7" fill="#fbbf24" opacity="0.48" className="anim-lava-float-1" />
            <path d="M-6 36 L14 8 L22 8 L2 36 Z" fill="#ffffff" opacity="0.18" className="anim-strip-glide" />
          </>
        ) : (
          <path d="M8 31 L20 12 L25 12 L13 31 Z" fill="#ffffff" opacity="0.06" />
        )}
      </g>

      {/* Brushed metal pedestal stand */}
      <rect x="22" y="34.5" width="4" height="4.5" fill={`url(#stand-${uid})`} />
      <rect x="14" y="38.5" width="20" height="2.4" rx="1.2" fill={`url(#stand-${uid})`} />
      {/* Standby/Power micro-LED */}
      <circle cx="24" cy="33.8" r="0.9" fill={isOn ? '#38bdf8' : '#ef4444'} />
    </svg>
  );
}

/* =========================================================
   REALISTIC ANIMATED APPLIANCES & WATER METER ICONS
   ========================================================= */
export function RealisticApplianceIcon({
  icon,
  status,
  size = 44,
}: {
  icon: ApplianceIconType;
  status: ApplianceStatus;
  size?: number;
}) {
  const uid = useId().replace(/:/g, '');
  const running = status === 'running';
  const done = status === 'done';

  if (icon === 'washer') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <defs>
          <linearGradient id={`wBody-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="50%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id={`wRim-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="50%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
          <clipPath id={`wDrum-${uid}`}>
            <circle cx="24" cy="28" r="9" />
          </clipPath>
        </defs>
        {/* Cabinet */}
        <rect
          x="7"
          y="5"
          width="34"
          height="38"
          rx="6"
          fill={`url(#wBody-${uid})`}
          stroke={running ? 'rgba(56, 189, 248, 0.55)' : done ? 'rgba(16, 185, 129, 0.5)' : 'rgba(255,255,255,0.14)'}
          strokeWidth="1.2"
        />
        {/* Control panel strip */}
        <rect x="7.5" y="5.5" width="33" height="8" rx="5.5" fill="rgba(255,255,255,0.06)" />
        <rect x="11" y="8.2" width="8" height="2.6" rx="1.3" fill="#64748b" />
        <circle cx="24" cy="9.5" r="2.1" fill="#cbd5e1" />
        <rect x="30" y="8" width="7" height="3" rx="1.2" fill={running ? '#38bdf8' : done ? '#34d399' : '#334155'} />

        {/* Chrome porthole bezel */}
        <circle cx="24" cy="28" r="11.5" fill={`url(#wRim-${uid})`} />
        <circle cx="24" cy="28" r="9.2" fill="#07111e" />

        {/* Spinning soapy drum + laundry */}
        <g clipPath={`url(#wDrum-${uid})`}>
          {running && (
            <g className="anim-spin-fast" style={{ transformOrigin: '24px 28px' }}>
              <path d="M18 25 C20 21 25 22 26 25 C24 27 20 27 18 25 Z" fill="#f472b6" opacity="0.7" />
              <path d="M23 31 C26 28 30 30 29 33 C26 34 23 33 23 31 Z" fill="#fbbf24" opacity="0.75" />
              <path d="M17 30 C19 28 22 29 21 33 C18 33 16 32 17 30 Z" fill="#e2e8f0" opacity="0.7" />
            </g>
          )}
          <path
            className={running ? 'anim-wave' : undefined}
            d="M8 29 Q 14 25 20 29 T 32 29 T 44 29 V 40 H 8 Z"
            fill={running ? '#38bdf8' : done ? '#10b981' : '#334155'}
            opacity={running ? 0.65 : done ? 0.25 : 0.2}
          />
          {running && (
            <>
              <circle cx="20" cy="28" r="1.4" fill="#ffffff" className="anim-drop-1" />
              <circle cx="27" cy="29" r="1.1" fill="#e0f2fe" className="anim-drop-2" />
            </>
          )}
          {/* Curved glass highlight */}
          <path d="M17.5 23 C19.5 20 23 19.5 26 20" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.38" />
        </g>
      </svg>
    );
  }

  // DRYER — Heat-pump condenser dryer with amber glass & warm rotating air vortex
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <defs>
        <linearGradient id={`dBody-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="50%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id={`dRim-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="55%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <clipPath id={`dDrum-${uid}`}>
          <circle cx="24" cy="28" r="9" />
        </clipPath>
      </defs>
      <rect
        x="7"
        y="5"
        width="34"
        height="38"
        rx="6"
        fill={`url(#dBody-${uid})`}
        stroke={running ? 'rgba(245, 158, 11, 0.55)' : done ? 'rgba(16, 185, 129, 0.5)' : 'rgba(255,255,255,0.14)'}
        strokeWidth="1.2"
      />
      <rect x="7.5" y="5.5" width="33" height="8" rx="5.5" fill="rgba(255,255,255,0.06)" />
      <rect x="11" y="8.2" width="8" height="2.6" rx="1.3" fill="#64748b" />
      <circle cx="24" cy="9.5" r="2.1" fill="#cbd5e1" />
      <rect x="30" y="8" width="7" height="3" rx="1.2" fill={running ? '#f59e0b' : done ? '#34d399' : '#334155'} />

      <circle cx="24" cy="28" r="11.5" fill={`url(#dRim-${uid})`} />
      <circle cx="24" cy="28" r="9.2" fill={running ? '#1c1208' : '#0b0f17'} />

      <g clipPath={`url(#dDrum-${uid})`}>
        {running ? (
          <g className="anim-spin-fast" style={{ transformOrigin: '24px 28px' }}>
            <path d="M24 20.5 C29 22 29.5 27 24 28" stroke="#fde68a" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M24 35.5 C19 34 18.5 29 24 28" stroke="#f59e0b" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M16.5 28 C18.5 23 23 23 24 28" stroke="#fb923c" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M31.5 28 C29.5 33 25 33 24 28" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
          </g>
        ) : (
          <circle cx="24" cy="28" r="4.5" stroke="#475569" strokeWidth="1.5" strokeDasharray="3 3" />
        )}
        <path d="M17.5 23 C19.5 20 23 19.5 26 20" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.32" />
      </g>
    </svg>
  );
}

export function RealisticWaterMeterIcon({
  leakDetected,
  size = 44,
}: {
  leakDetected: boolean;
  size?: number;
}) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <defs>
        <linearGradient id={`drop-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={leakDetected ? '#fca5a5' : '#7dd3fc'} />
          <stop offset="50%" stopColor={leakDetected ? '#ef4444' : '#0ea5e9'} />
          <stop offset="100%" stopColor={leakDetected ? '#991b1b' : '#0369a1'} />
        </linearGradient>
        <radialGradient id={`dropGlow-${uid}`} cx="50%" cy="60%" r="50%">
          <stop offset="0%" stopColor={leakDetected ? '#ef4444' : '#38bdf8'} stopOpacity="0.45" />
          <stop offset="100%" stopColor={leakDetected ? '#ef4444' : '#38bdf8'} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`dropClip-${uid}`}>
          <path d="M24 6 C24 6 11 20.5 11 29.5 C11 36.8 16.8 42.5 24 42.5 C31.2 42.5 37 36.8 37 29.5 C37 20.5 24 6 24 6 Z" />
        </clipPath>
      </defs>
      <circle cx="24" cy="28" r="19" fill={`url(#dropGlow-${uid})`} className="anim-soft-pulse" />
      <path
        d="M24 6 C24 6 11 20.5 11 29.5 C11 36.8 16.8 42.5 24 42.5 C31.2 42.5 37 36.8 37 29.5 C37 20.5 24 6 24 6 Z"
        fill="#081626"
        stroke={leakDetected ? '#fca5a5' : '#7dd3fc'}
        strokeWidth="1.4"
      />
      <g clipPath={`url(#dropClip-${uid})`}>
        <path
          className="anim-wave"
          d="M2 25 Q 10 21 18 25 T 34 25 T 50 25 T 66 25 V 46 H 2 Z"
          fill={`url(#drop-${uid})`}
          opacity="0.92"
        />
        <circle cx="20" cy="31" r="1.4" fill="#e0f2fe" className="anim-drop-1" />
        <circle cx="28" cy="33" r="1.1" fill="#ffffff" className="anim-drop-2" />
      </g>
      {/* Glossy 3D specular highlight */}
      <path d="M18.5 21 C16 25 15.5 29.5 17 33" stroke="#ffffff" strokeWidth="2.1" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}

/* =========================================================
   REALISTIC HEAT PUMP & ARCHITECTURAL GARAGE DOOR
   ========================================================= */
export function RealisticHeatPumpIcon({ mode, size = 36 }: { mode: HeatPumpMode; size?: number }) {
  const uid = useId().replace(/:/g, '');
  const accent =
    mode === 'heating' ? '#f97316' : mode === 'cooling' ? '#38bdf8' : mode === 'eco' ? '#10b981' : '#64748b';
  const active = mode !== 'off';

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <defs>
        <linearGradient id={`hpBox-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="50%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      {active && <circle cx="24" cy="24" r="21" fill={accent} opacity="0.22" />}
      {/* Architectural Daikin Altherma outdoor unit */}
      <rect x="4" y="8" width="40" height="32" rx="6" fill={`url(#hpBox-${uid})`} stroke={accent} strokeWidth="1.4" />
      <circle cx="20" cy="24" r="11" fill="#070c14" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />
      {/* 3D Curved spinning impeller blades */}
      <g
        className={active ? 'anim-spin-slow' : undefined}
        style={{
          transformOrigin: '20px 24px',
          transformBox: 'view-box',
          animationDuration: mode === 'eco' ? '4.8s' : '2.1s',
        }}
      >
        <path d="M20 14 C24 17 24 21.5 20 24 C16.5 21.5 16.5 17 20 14 Z" fill={active ? accent : '#475569'} />
        <path d="M28.8 29 C24.8 29.8 21.2 27.5 20 24 C23.2 22.5 27.2 25 28.8 29 Z" fill={active ? accent : '#475569'} />
        <path d="M11.2 29 C12.8 25 16.8 22.5 20 24 C18.8 27.5 15.2 29.8 11.2 29 Z" fill={active ? accent : '#475569'} />
      </g>
      <circle cx="20" cy="24" r="2.6" fill="#e2e8f0" />
      {/* Brushed side fins */}
      <line x1="34.5" y1="15" x2="40" y2="15" stroke={active ? accent : '#475569'} strokeWidth="1.8" strokeLinecap="round" />
      <line x1="34.5" y1="20.5" x2="40" y2="20.5" stroke={active ? accent : '#475569'} strokeWidth="1.8" strokeLinecap="round" />
      <line x1="34.5" y1="26" x2="40" y2="26" stroke={active ? accent : '#475569'} strokeWidth="1.8" strokeLinecap="round" />
      <line x1="34.5" y1="31.5" x2="40" y2="31.5" stroke={active ? accent : '#475569'} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function RealisticGarageDoorIcon({ state, size = 44 }: { state: GarageDoorState; size?: number }) {
  const uid = useId().replace(/:/g, '');
  const isOpen = state === 'open';
  const isOpening = state === 'opening';
  const isClosing = state === 'closing';
  const doorTranslateY = isOpen ? -19 : 0;

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <defs>
        <linearGradient id={`woodFacade-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="50%" stopColor="#78350f" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
        <linearGradient id={`slat-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <linearGradient id={`bayGlow-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.08" />
        </linearGradient>
        <clipPath id={`bayClip-${uid}`}>
          <rect x="9" y="19" width="30" height="21" rx="1.5" />
        </clipPath>
      </defs>
      {/* Flat-roofed modern wood-clad garage wing (matching New House 758 G1) */}
      <rect x="3" y="10" width="42" height="3.5" rx="1.5" fill="#334155" />
      <rect x="4.5" y="13.5" width="39" height="27.5" rx="2" fill={`url(#woodFacade-${uid})`} stroke="rgba(255,255,255,0.16)" strokeWidth="0.9" />
      {/* Warm soffit spotlights */}
      <circle cx="15" cy="16.2" r="1.3" fill="#fde68a" />
      <circle cx="24" cy="16.2" r="1.3" fill="#fde68a" />
      <circle cx="33" cy="16.2" r="1.3" fill="#fde68a" />

      {/* Garage bay interior */}
      <rect x="9" y="19" width="30" height="21" rx="1.5" fill={isOpen || isOpening ? `url(#bayGlow-${uid})` : '#060a12'} />

      {/* Sliding dark-graphite sectional garage door */}
      <g clipPath={`url(#bayClip-${uid})`}>
        <g
          className={isOpening ? 'garage-slats-opening' : isClosing ? 'garage-slats-closing' : undefined}
          style={{
            transform: isOpening || isClosing ? undefined : `translateY(${doorTranslateY}px)`,
            transition: 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <rect x="9" y="19" width="30" height="21" fill={`url(#slat-${uid})`} stroke="#94a3b8" strokeWidth="0.9" />
          <line x1="9" y1="24.2" x2="39" y2="24.2" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
          <line x1="9" y1="29.5" x2="39" y2="29.5" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
          <line x1="9" y1="34.8" x2="39" y2="34.8" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
        </g>
      </g>
    </svg>
  );
}

/* =========================================================
   REALISTIC 3D ENERGY FLOW ICONS (PV, ECOFLOW, HOUSE, GRID)
   ========================================================= */
export function RealisticSolarPvIcon({ active, size = 38 }: { active: boolean; size?: number }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <defs>
        <radialGradient id={`pvSun-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="1" />
          <stop offset="45%" stopColor="#f59e0b" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`pvCell-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={active ? '#1d4ed8' : '#1e293b'} />
          <stop offset="55%" stopColor={active ? '#0f295c' : '#0f172a'} />
          <stop offset="100%" stopColor="#081326" />
        </linearGradient>
        <linearGradient id={`pvFrame-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
        <clipPath id={`pvClip-${uid}`}>
          <polygon points="10,20 38,20 43,38 5,38" />
        </clipPath>
      </defs>

      {/* Radiant sun corona behind roof panel */}
      <circle
        cx="24"
        cy="13"
        r={active ? 13 : 7}
        fill={`url(#pvSun-${uid})`}
        opacity={active ? 0.95 : 0.22}
        className={active ? 'anim-soft-pulse' : undefined}
      />
      <circle cx="24" cy="13" r="5" fill={active ? '#fde047' : '#64748b'} />
      {active && (
        <g stroke="#fde047" strokeWidth="1.5" strokeLinecap="round" opacity="0.85" className="anim-spin-slow" style={{ transformOrigin: '24px 13px' }}>
          <line x1="24" y1="3.5" x2="24" y2="6" />
          <line x1="14.5" y1="13" x2="17" y2="13" />
          <line x1="31" y1="13" x2="33.5" y2="13" />
          <line x1="17.2" y1="6.2" x2="19" y2="8" />
          <line x1="29" y1="8" x2="30.8" y2="6.2" />
        </g>
      )}

      {/* 3D Monocrystalline solar array panel */}
      <polygon
        points="10,20 38,20 43,38 5,38"
        fill={`url(#pvCell-${uid})`}
        stroke={`url(#pvFrame-${uid})`}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Panel grid & metallic busbars */}
      <g clipPath={`url(#pvClip-${uid})`}>
        <line x1="17" y1="20" x2="14.5" y2="38" stroke="rgba(148, 163, 184, 0.45)" strokeWidth="1" />
        <line x1="24" y1="20" x2="24" y2="38" stroke="rgba(148, 163, 184, 0.45)" strokeWidth="1" />
        <line x1="31" y1="20" x2="33.5" y2="38" stroke="rgba(148, 163, 184, 0.45)" strokeWidth="1" />
        <line x1="8" y1="26" x2="40" y2="26" stroke="rgba(148, 163, 184, 0.45)" strokeWidth="1" />
        <line x1="6.5" y1="32" x2="41.5" y2="32" stroke="rgba(148, 163, 184, 0.45)" strokeWidth="1" />
        {/* Warm sun shimmer gliding across glass panel */}
        {active && (
          <rect
            x="-6"
            y="18"
            width="12"
            height="24"
            fill="rgba(254, 240, 138, 0.28)"
            transform="skewX(-22)"
            className="anim-strip-glide"
          />
        )}
      </g>
      {/* Stand shadow */}
      <line x1="15" y1="41" x2="33" y2="41" stroke="rgba(148, 163, 184, 0.5)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function RealisticEcoFlowIcon({
  soc,
  charging,
  discharging,
  size = 40,
}: {
  soc: number;
  charging: boolean;
  discharging: boolean;
  size?: number;
}) {
  const uid = useId().replace(/:/g, '');
  const clamped = Math.max(0, Math.min(100, soc));
  const active = charging || discharging;
  const accent = charging ? '#10b981' : discharging ? '#34d399' : '#64748b';
  const fillH = Math.max(2, (clamped / 100) * 16);
  const fillY = 33 - fillH;
  const ringR = 20.5;
  const ringC = 2 * Math.PI * ringR;
  const ringDash = (clamped / 100) * ringC;

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <defs>
        <linearGradient id={`efBody-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="45%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id={`efFill-${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="65%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#6ee7b7" />
        </linearGradient>
      </defs>

      {/* Outer live SoC circular halo */}
      <circle cx="24" cy="24" r={ringR} stroke="rgba(255,255,255,0.1)" strokeWidth="2.2" fill="rgba(6, 12, 22, 0.45)" />
      <circle
        cx="24"
        cy="24"
        r={ringR}
        stroke={accent}
        strokeWidth="2.4"
        strokeDasharray={`${ringDash} ${ringC}`}
        strokeLinecap="round"
        transform="rotate(-90 24 24)"
        style={{ transition: 'stroke-dasharray 400ms ease' }}
      />

      {/* EcoFlow dual top handle */}
      <path d="M16 14.5 V12.5 C16 11.2 17 10.5 18.4 10.5 H29.6 C31 10.5 32 11.2 32 12.5 V14.5" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round" />

      {/* EcoFlow titanium-slate station housing */}
      <rect x="13" y="14" width="22" height="22" rx="4" fill={`url(#efBody-${uid})`} stroke="rgba(255,255,255,0.22)" strokeWidth="1.1" />

      {/* Front OLED energy level window */}
      <rect x="16.5" y="17" width="15" height="16" rx="2.5" fill="#040811" stroke="rgba(255,255,255,0.1)" strokeWidth="0.9" />
      <rect
        x="18"
        y={fillY}
        width="12"
        height={fillH}
        rx="1.6"
        fill={`url(#efFill-${uid})`}
        opacity={active ? 0.95 : 0.65}
        style={{ transition: 'y 380ms ease, height 380ms ease' }}
      />

      {/* Glowing status bolt inside battery station */}
      {charging && (
        <path
          d="M25.2 18.8 L20.8 25.2 H23.9 L22.8 31.2 L27.3 24.4 H24.2 Z"
          fill="#ffffff"
          className="anim-soft-pulse"
        />
      )}
      {discharging && !charging && (
        <path
          d="M20.5 24.5 H27.5 M24.8 21.8 L27.5 24.5 L24.8 27.2"
          stroke="#ecfdf5"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="anim-soft-pulse"
        />
      )}
    </svg>
  );
}

export function RealisticSmartHouseIcon({ loadW, size = 38 }: { loadW: number; size?: number }) {
  const uid = useId().replace(/:/g, '');
  const glowOpacity = Math.max(0.35, Math.min(1, loadW / 3200));

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <defs>
        <linearGradient id={`hRoof-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <linearGradient id={`hWood-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b45309" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
        <linearGradient id={`hWin-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <radialGradient id={`hAura-${uid}`} cx="50%" cy="62%" r="52%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="24" cy="27" r="20" fill={`url(#hAura-${uid})`} opacity={glowOpacity} />
      {/* Modern timber-clad body (New House 758 G1 inspiration) */}
      <path d="M11 21 L24 10.5 L37 21 V39 H11 Z" fill={`url(#hWood-${uid})`} stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
      {/* Sharp architectural graphite gable roof */}
      <path d="M6.5 22.5 L24 8.5 L41.5 22.5 L38.8 25 L24 13 L9.2 25 Z" fill={`url(#hRoof-${uid})`} stroke="rgba(255,255,255,0.3)" strokeWidth="0.9" strokeLinejoin="round" />
      {/* Warm illuminated tall modern windows */}
      <rect x="15" y="24" width="7.5" height="12.5" rx="1.4" fill={`url(#hWin-${uid})`} opacity={glowOpacity} />
      <rect x="25.5" y="24" width="7.5" height="12.5" rx="1.4" fill={`url(#hWin-${uid})`} opacity={glowOpacity * 0.92} />
      {/* Window mullions */}
      <line x1="18.75" y1="24" x2="18.75" y2="36.5" stroke="#1e293b" strokeWidth="1" />
      <line x1="25.5" y1="30" x2="33" y2="30" stroke="#1e293b" strokeWidth="1" />
      {/* Base plinth */}
      <line x1="8" y1="39.5" x2="40" y2="39.5" stroke="rgba(255,255,255,0.28)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function RealisticGridTowerIcon({
  importing,
  exporting,
  size = 38,
}: {
  importing: boolean;
  exporting: boolean;
  size?: number;
}) {
  const uid = useId().replace(/:/g, '');
  const active = importing || exporting;
  const accent = exporting ? '#34d399' : importing ? '#38bdf8' : '#64748b';

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <defs>
        <radialGradient id={`gHalo-${uid}`} cx="50%" cy="35%" r="55%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`gSteel-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
      </defs>

      {active && <circle cx="24" cy="20" r="19" fill={`url(#gHalo-${uid})`} className="anim-soft-pulse" />}

      {/* 3D Steel Lattice Transmission Pylon */}
      <path
        d="M24 7 L15 40 M24 7 L33 40 M17.5 31 L30.5 31 M19.5 22 L28.5 22 M16.5 36 L29.5 26 M31.5 36 L18.5 26"
        stroke={`url(#gSteel-${uid})`}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Upper & lower crossarms */}
      <line x1="12" y1="15" x2="36" y2="15" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
      <line x1="9" y1="22" x2="39" y2="22" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
      {/* Glowing insulators & energy sparks */}
      <circle cx="12" cy="17.2" r="2.1" fill={active ? accent : '#475569'} className={active ? 'anim-soft-pulse' : undefined} />
      <circle cx="36" cy="17.2" r="2.1" fill={active ? accent : '#475569'} className={active ? 'anim-soft-pulse' : undefined} />
      <circle cx="9" cy="24.2" r="2.1" fill={active ? accent : '#475569'} className={active ? 'anim-soft-pulse' : undefined} />
      <circle cx="39" cy="24.2" r="2.1" fill={active ? accent : '#475569'} className={active ? 'anim-soft-pulse' : undefined} />
      {/* Base */}
      <line x1="11" y1="40.5" x2="37" y2="40.5" stroke="rgba(255,255,255,0.28)" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

