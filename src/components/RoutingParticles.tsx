import React, { useCallback, useRef } from 'react';
import { useLang } from '../i18n';
import { glow, useCanvasLoop } from './motion';

// The router of the IEEE IS'26 paper: question -> top-3 passages -> contradiction check -> local SLM or API LLM.
// Positions are [along the flow, across it], 0 to 1: top to bottom in a tall card, left to right in a wide one.
const QUERY = [0.1, 0.5];
const PASSAGES = [[0.35, 0.2], [0.35, 0.5], [0.35, 0.8]];
const ROUTER = [0.61, 0.5];
const LOCAL = [0.87, 0.25];
const API = [0.87, 0.75];
const API_SHARE = 0.65; // the paper's budget: about 65% of the questions still go to the API
const PULSE_EVERY = 0.9;
const PULSE_LIFE = 3.2;

const ease = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const mix = (a: number[], b: number[], u: number) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];

/** Dust that gathers into the paper's routing diagram as the card scrolls in, then carries questions through it. */
export const RoutingParticles: React.FC = () => {
  const { lang } = useLang();
  const ref = useRef<HTMLCanvasElement>(null);

  const setup = useCallback(
    (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      const tall = h > w;
      const place = ([flow, across]: number[]) => (tall ? [across * w, flow * h] : [flow * w, across * h]);
      const unit = Math.min(w, h) / 400;

      const amber = glow('255, 184, 96');
      const pale = glow('255, 238, 208');
      const coral = glow('255, 120, 84');
      const teal = glow('96, 214, 200');

      // Every speck belongs to one place of the diagram; `flow` decides when it arrives
      const specks: { x: number; y: number; flow: number; sprite: HTMLCanvasElement; size: number; angle: number; far: number; phase: number }[] = [];
      const add = (x: number, y: number, flow: number, sprite: HTMLCanvasElement, size: number) =>
        specks.push({ x, y, flow, sprite, size, angle: Math.random() * Math.PI * 2, far: 0.35 + Math.random() * 0.75, phase: Math.random() * Math.PI * 2 });
      const ring = (at: number[], radius: number, count: number, sprite: HTMLCanvasElement) => {
        const [x, y] = place(at);
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2;
          const r = radius * unit * (i % 4 ? 0.95 + Math.random() * 0.1 : Math.sqrt(Math.random()));
          add(x + Math.cos(a) * r, y + Math.sin(a) * r, at[0], sprite, 4 + Math.random() * 3);
        }
      };
      const line = (a: number[], b: number[], count: number, sprite: HTMLCanvasElement) => {
        for (let i = 0; i < count; i++) {
          const m = mix(a, b, 0.16 + 0.68 * Math.random());
          const [x, y] = place(m);
          add(x + (Math.random() - 0.5) * 3, y + (Math.random() - 0.5) * 3, m[0], sprite, 2.5 + Math.random() * 2);
        }
      };
      ring(QUERY, 26, 110, pale);
      PASSAGES.forEach((p) => {
        line(QUERY, p, 60, pale);
        ring(p, 24, 90, amber);
        line(p, ROUTER, 60, amber);
      });
      ring(ROUTER, 40, 190, coral);
      line(ROUTER, LOCAL, 70, teal);
      line(ROUTER, API, 70, amber);
      ring(LOCAL, 32, 130, teal);
      ring(API, 32, 130, amber);

      const labels: [number[], number, string, string][] = (
        lang === 'en'
          ? [[QUERY, 26, 'QUESTION', '#f3e4c8'], [PASSAGES[tall ? 1 : 2], 24, 'TOP-3 PASSAGES', '#f0c17a'], [ROUTER, 40, 'DO THEY CONTRADICT?', '#ff9d7e'], [LOCAL, 32, 'LOCAL SLM ~35%', '#8fded2'], [API, 32, 'API LLM ~65%', '#f0c17a']]
          : [[QUERY, 26, 'CÂU HỎI', '#f3e4c8'], [PASSAGES[tall ? 1 : 2], 24, '3 ĐOẠN VĂN', '#f0c17a'], [ROUTER, 40, 'CÓ MÂU THUẪN?', '#ff9d7e'], [LOCAL, 32, 'SLM LOCAL ~35%', '#8fded2'], [API, 32, 'API LLM ~65%', '#f0c17a']]
      ) as [number[], number, string, string][];
      const font = `500 ${tall ? 12 : 10}px ${getComputedStyle(canvas).getPropertyValue('--mono')}`;

      const blob = (sprite: HTMLCanvasElement, x: number, y: number, size: number, alpha: number) => {
        ctx.globalAlpha = clamp(alpha);
        ctx.drawImage(sprite, x - size / 2, y - size / 2, size, size);
      };

      return (t, _step, still) => {
        const box = canvas.getBoundingClientRect();
        // 0 when the card enters the screen from below, 1 when it is well in view
        const progress = still ? 1 : clamp((window.innerHeight - box.top) / (Math.min(window.innerHeight, box.height) * 0.85));
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'lighter';

        specks.forEach((s) => {
          const there = ease(clamp((progress - 0.12 - s.flow * 0.42) / 0.4));
          const angle = s.angle + t * 0.12 + there * 1.2;
          const reach = s.far * Math.max(w, h) * 0.62;
          const x = w / 2 + Math.cos(angle) * reach;
          const y = h / 2 + Math.sin(angle) * reach * 0.8;
          const alive = Math.sin(t * 1.4 + s.phase);
          blob(s.sprite, x + (s.x + alive * 0.9 - x) * there, y + (s.y + alive * 0.9 - y) * there, s.size, 0.45 + 0.3 * there + 0.2 * alive);
        });

        const ready = clamp((progress - 0.92) / 0.08);
        if (ready > 0 && !still) {
          for (let n = Math.floor(t / PULSE_EVERY); n * PULSE_EVERY > t - PULSE_LIFE && n >= 0; n--) {
            const age = (t - n * PULSE_EVERY) / PULSE_LIFE;
            const toApi = (n * 0.618034) % 1 < API_SHARE;
            const goal = toApi ? API : LOCAL;
            const dot = (at: number[], sprite: HTMLCanvasElement, size: number, alpha = 1) => {
              const [x, y] = place(at);
              blob(sprite, x, y, size, alpha * ready);
            };
            if (age < 0.3) PASSAGES.forEach((p) => dot(mix(QUERY, p, ease(age / 0.3)), pale, 15));
            else if (age < 0.6) PASSAGES.forEach((p) => dot(mix(p, ROUTER, ease((age - 0.3) / 0.3)), amber, 15));
            else if (age < 0.68) dot(ROUTER, coral, 130 * unit, Math.sin(((age - 0.6) / 0.08) * Math.PI) * 0.8);
            else if (age < 0.88) dot(mix(ROUTER, goal, ease((age - 0.68) / 0.2)), toApi ? amber : teal, 20);
            else dot(goal, toApi ? amber : teal, 120 * unit, (1 - (age - 0.88) / 0.12) * 0.8);
          }
        }

        ctx.globalCompositeOperation = 'source-over';
        ctx.font = font;
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#1f1612';
        ctx.lineWidth = 7;
        ctx.lineJoin = 'round';
        labels.forEach(([at, radius, text, color]) => {
          ctx.globalAlpha = clamp((progress - 0.5 - at[0] * 0.42) / 0.12);
          ctx.fillStyle = color;
          const [x, y] = place(at);
          const below = y + radius * unit + (tall ? 20 : 13);
          ctx.strokeText(text, x, below); // dark edge, so the dotted lines do not cut through the letters
          ctx.fillText(text, x, below);
        });
        ctx.globalAlpha = 1;
      };
    },
    [lang]
  );
  useCanvasLoop(ref, setup);

  return <canvas ref={ref} className="routing-particles" aria-hidden="true" />;
};
