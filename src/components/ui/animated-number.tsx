'use client';

import { useEffect, useRef } from 'react';
import { formatInt } from '@/lib/format';

interface AnimatedNumberProps {
  value: number | null | undefined;
  format?: (n: number) => string;
  className?: string;
}

/**
 * Tweens between values by writing to the DOM directly, so a live counter
 * that changes every second costs no React re-renders while it animates.
 */
export function AnimatedNumber({ value, format = formatInt, className }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef<number | null>(value ?? null);

  useEffect(() => {
    const el = ref.current;
    if (!el || value == null) return;
    const from = shown.current ?? value;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (from === value || reduce) {
      shown.current = value;
      el.textContent = format(value);
      return;
    }
    const start = performance.now();
    let frame = requestAnimationFrame(function step(t) {
      const p = Math.min(1, (t - start) / 500);
      const eased = 1 - (1 - p) ** 3;
      const current = from + (value - from) * eased;
      shown.current = current;
      el.textContent = format(current);
      if (p < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, format]);

  return (
    <span ref={ref} className={className}>
      {value == null ? '—' : format(value)}
    </span>
  );
}
