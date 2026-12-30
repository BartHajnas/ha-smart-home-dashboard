import { useEffect, useRef } from 'react';

interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

function formatNum(val: number, decimals: number, prefix: string, suffix: string): string {
  const formatted = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toString();
  return `${prefix}${formatted}${suffix}`;
}

export function AnimatedNumber({
  value,
  decimals = 0,
  duration = 380,
  prefix = '',
  suffix = '',
  className,
}: AnimatedNumberProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const fromRef = useRef(value);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const el = spanRef.current;
    const startVal = fromRef.current;
    if (!el || Math.abs(value - startVal) < 0.001) {
      fromRef.current = value;
      if (el) el.textContent = formatNum(value, decimals, prefix, suffix);
      return;
    }

    const startTime = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = startVal + (value - startVal) * eased;
      fromRef.current = next;
      if (spanRef.current) {
        spanRef.current.textContent = formatNum(next, decimals, prefix, suffix);
      }
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = value;
        if (spanRef.current) {
          spanRef.current.textContent = formatNum(value, decimals, prefix, suffix);
        }
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [value, decimals, duration, prefix, suffix]);

  return (
    <span ref={spanRef} className={className}>
      {formatNum(fromRef.current, decimals, prefix, suffix)}
    </span>
  );
}
