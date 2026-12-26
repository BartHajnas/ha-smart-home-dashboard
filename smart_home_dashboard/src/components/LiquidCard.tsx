import { ReactNode, useCallback, useRef } from 'react';
import { motion } from 'motion/react';

interface LiquidCardProps {
  id?: string;
  className?: string;
  children: ReactNode;
  interactive?: boolean;
  delay?: number;
  role?: string;
  tabIndex?: number;
  'aria-label'?: string;
  'aria-pressed'?: boolean;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
  onPointerDown?: React.PointerEventHandler<HTMLDivElement>;
  onPointerUp?: React.PointerEventHandler<HTMLDivElement>;
  onPointerLeave?: React.PointerEventHandler<HTMLDivElement>;
  onPointerCancel?: React.PointerEventHandler<HTMLDivElement>;
  onPointerMove?: React.PointerEventHandler<HTMLDivElement>;
  style?: React.CSSProperties;
}

export function LiquidCard({
  id,
  className = '',
  children,
  interactive = false,
  delay = 0,
  role,
  tabIndex,
  'aria-label': ariaLabel,
  'aria-pressed': ariaPressed,
  onClick,
  onKeyDown,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  onPointerMove,
  style,
}: LiquidCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  const handleMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const el = ref.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
        const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
        el.style.setProperty('--gx', `${x.toFixed(1)}%`);
        el.style.setProperty('--gy', `${y.toFixed(1)}%`);
      }
      onPointerMove?.(e);
    },
    [onPointerMove]
  );

  return (
    <motion.div
      ref={ref}
      id={id}
      className={`liquid-card ${className}`}
      style={style}
      role={role}
      tabIndex={tabIndex}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      initial={{ opacity: 0, y: 14, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.48,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileTap={interactive ? { scale: 0.978 } : undefined}
      onClick={onClick}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerLeave}
      onPointerCancel={onPointerCancel}
      onPointerMove={handleMove}
    >
      <div className="liquid-specular-sheen" aria-hidden="true" />
      {children}
    </motion.div>
  );
}
