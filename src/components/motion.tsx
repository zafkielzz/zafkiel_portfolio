import React, { RefObject, useEffect, useRef, useSyncExternalStore } from 'react';
import { Pause, Play } from 'lucide-react';
import { useLang } from '../i18n';

const KEY = 'motion-paused';
const listeners = new Set<() => void>();
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

const isPaused = () => localStorage.getItem(KEY) === '1';
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** One switch for every moving picture on the site. */
export const MotionToggle: React.FC = () => {
  const { t } = useLang();
  const paused = useSyncExternalStore(subscribe, isPaused);
  if (reduced.matches) return null;
  return (
    <button
      type="button"
      className="motion-toggle"
      onClick={() => {
        localStorage.setItem(KEY, paused ? '0' : '1');
        listeners.forEach((l) => l());
      }}
      aria-label={paused ? t({ en: 'Play background motion', vi: 'Phát chuyển động nền' }) : t({ en: 'Pause background motion', vi: 'Dừng chuyển động nền' })}
    >
      {paused ? <Play size={12} /> : <Pause size={12} />}
    </button>
  );
};

/** t = seconds of motion so far, still = this is the only frame (paused or reduced motion) */
export type Draw = (t: number, step: number, still: boolean) => void;

export const glow = (color: string) => {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 64;
  const c = sprite.getContext('2d')!;
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, `rgba(${color}, 1)`);
  g.addColorStop(0.25, `rgba(${color}, 0.45)`);
  g.addColorStop(1, `rgba(${color}, 0)`);
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  return sprite;
};

/** Runs a canvas only while it is on screen. `setup` must be stable (module level or useCallback). */
export const useCanvasLoop = (ref: RefObject<HTMLCanvasElement>, setup: (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => Draw) => {
  const paused = useSyncExternalStore(subscribe, isPaused);
  const clock = useRef(0);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const still = paused || reduced.matches;
    let draw: Draw | null = null;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const step = Math.min((now - last) / 1000, 0.05);
      last = now;
      draw?.((clock.current += step), step, false);
      frame = requestAnimationFrame(tick);
    };

    const onScreen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting || still) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    });
    // The observer also fires once at the start, so this is the only place that sets up
    const onSize = new ResizeObserver(() => {
      draw = setup(canvas, ctx);
      if (still) draw((clock.current = Math.max(clock.current, 3)), 0, true);
    });
    onSize.observe(canvas);
    onScreen.observe(canvas);
    return () => {
      onSize.disconnect();
      onScreen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [paused, ref, setup]);
};
