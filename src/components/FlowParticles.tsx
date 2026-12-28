import React, { useCallback, useRef } from 'react';
import type { Flow, Icon, Tint } from '../data/flows';
import { useLang } from '../i18n';
import { glow, useCanvasLoop } from './motion';

const TAU = Math.PI * 2;
const RUN_EVERY = 1.5; // seconds between two signals
const STEP = 1.05; // seconds for a signal to go from one place to the next

const COLORS: Record<Tint, [glow: string, label: string]> = {
  pale: ['255, 238, 208', '#f3e4c8'],
  amber: ['255, 184, 96', '#f0c17a'],
  coral: ['255, 120, 84', '#ff9d7e'],
  teal: ['96, 214, 200', '#8fded2']
};

// Small line drawings, -1 to 1 in both directions
type Line = [number, number][];
const arc = (x: number, y: number, r: number, from = 0, to = 1, flat = 1): Line =>
  Array.from({ length: 17 }, (_, i) => {
    const a = (from + ((to - from) * i) / 16) * TAU;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r * flat];
  });
const box = (x: number, y: number): Line => [[-x, -y], [x, -y], [x, y], [-x, y], [-x, -y]];
const ICONS: Record<Icon, Line[]> = {
  arrow: [[[-0.9, 0], [0.9, 0]], [[0.3, -0.6], [0.9, 0], [0.3, 0.6]]],
  bubble: [[[-1, -0.8], [1, -0.8], [1, 0.4], [-0.2, 0.4], [-0.6, 0.9], [-0.6, 0.4], [-1, 0.4], [-1, -0.8]]],
  camera: [box(1, 0.65), arc(0, 0, 0.38), [[-0.4, -0.65], [-0.2, -0.95], [0.2, -0.95], [0.4, -0.65]]],
  chart: [[[-1, -0.9], [-1, 1], [1, 1]], [[-0.8, 0.6], [-0.3, 0], [0.1, 0.3], [1, -0.8]]],
  check: [[[-0.9, 0.05], [-0.25, 0.7], [0.9, -0.7]]],
  chip: [box(0.62, 0.62), ...[-0.3, 0.3].flatMap((p): Line[] => [[[p, -1], [p, -0.62]], [[p, 0.62], [p, 1]], [[-1, p], [-0.62, p]], [[0.62, p], [1, p]]])],
  clock: [arc(0, 0, 1), [[0, -0.6], [0, 0], [0.45, 0.25]]],
  cross: [[[-0.7, -0.7], [0.7, 0.7]], [[0.7, -0.7], [-0.7, 0.7]]],
  cube: [[[0, -1], [0.87, -0.5], [0.87, 0.5], [0, 1], [-0.87, 0.5], [-0.87, -0.5], [0, -1]], [[-0.87, -0.5], [0, 0], [0.87, -0.5]], [[0, 0], [0, 1]]],
  doc: [box(0.72, 1), [[-0.4, -0.45], [0.4, -0.45]], [[-0.4, 0], [0.4, 0]], [[-0.4, 0.45], [0.4, 0.45]]],
  eye: [[[-1, 0], [-0.5, -0.5], [0, -0.65], [0.5, -0.5], [1, 0], [0.5, 0.5], [0, 0.65], [-0.5, 0.5], [-1, 0]], arc(0, 0, 0.26)],
  folder: [[[-1, -0.7], [-0.3, -0.7], [-0.1, -0.45], [1, -0.45], [1, 0.8], [-1, 0.8], [-1, -0.7]]],
  heart: [Array.from({ length: 25 }, (_, i): [number, number] => {
    const a = (i / 24) * TAU;
    return [Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16];
  })],
  list: [-0.6, 0, 0.6].flatMap((y): Line[] => [[[-0.9, y], [-0.75, y]], [[-0.35, y], [0.9, y]]]),
  panes: [box(1, 0.8), [[0.35, -0.8], [0.35, 0.8]], [[0.35, 0], [1, 0]]],
  person: [arc(0, -0.45, 0.42), arc(0, 0.95, 0.85, 0.5, 1)],
  phone: [box(0.55, 1), [[-0.15, 0.72], [0.15, 0.72]]],
  picture: [box(1, 0.8), [[-0.9, 0.6], [-0.3, -0.1], [0.1, 0.35], [0.4, 0.05], [0.9, 0.6]], arc(0.45, -0.4, 0.16)],
  points: [arc(0, 0, 0.45), ...[[0, 0], [0.2, 0.15], [-0.2, 0.12], [-0.8, -0.6], [0.8, -0.7], [0.85, 0.55], [-0.7, 0.75], [0.1, -0.9]].map(([x, y]): Line => [[x, y], [x, y]])],
  shield: [[[0, -1], [0.85, -0.65], [0.75, 0.3], [0, 1], [-0.75, 0.3], [-0.85, -0.65], [0, -1]]],
  sign: [[[0, -0.9], [1, 0.8], [-1, 0.8], [0, -0.9]], [[0, -0.25], [0, 0.3]]],
  squeeze: [[[-1, -0.9], [-0.7, 0.8], [-0.35, -0.5], [-0.05, 0.45], [0.2, -0.25], [0.4, 0.2], [0.6, 0], [1, -0.95]]],
  stack: [arc(0, -0.65, 0.8, 0, 1, 0.35), arc(0, 0, 0.8, 0, 0.5, 0.35), arc(0, 0.65, 0.8, 0, 0.5, 0.35), [[-0.8, -0.65], [-0.8, 0.65]], [[0.8, -0.65], [0.8, 0.65]]],
  star: [[[0, -1], [0.25, -0.25], [1, 0], [0.25, 0.25], [0, 1], [-0.25, 0.25], [-1, 0], [-0.25, -0.25], [0, -1]]],
  swap: [[[-0.9, -0.4], [0.9, -0.4]], [[0.5, -0.75], [0.9, -0.4], [0.5, -0.05]], [[0.9, 0.4], [-0.9, 0.4]], [[-0.5, 0.05], [-0.9, 0.4], [-0.5, 0.75]]],
  table: [box(1, 0.8), [[-1, -0.27], [1, -0.27]], [[-1, 0.27], [1, 0.27]], [[-0.33, -0.8], [-0.33, 0.8]], [[0.33, -0.8], [0.33, 0.8]]],
  target: [[[-0.5, -0.9], [-0.9, -0.9], [-0.9, -0.5]], [[0.5, -0.9], [0.9, -0.9], [0.9, -0.5]], [[0.5, 0.9], [0.9, 0.9], [0.9, 0.5]], [[-0.5, 0.9], [-0.9, 0.9], [-0.9, 0.5]], [[0, -0.45], [0.5, 0.4], [-0.5, 0.4], [0, -0.45]]],
  terminal: [[[-0.9, -0.6], [-0.2, 0], [-0.9, 0.6]], [[0, 0.6], [0.9, 0.6]]],
  text: [[[-0.7, 0.9], [0, -0.9], [0.7, 0.9]], [[-0.42, 0.25], [0.42, 0.25]]],
  tree: [[[-0.6, 0], [0, -0.9], [0.6, 0]], [[-1, 0.9], [-0.6, 0], [-0.3, 0.9]], [[0.3, 0.9], [0.6, 0], [1, 0.9]]],
  wave: [0.25, 0.6, 1, 0.45, 0.8, 0.5, 0.2].map((h, i): Line => [[i / 3 - 1, -h], [i / 3 - 1, h]])
};

const ease = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const clamp = (x: number) => Math.max(0, Math.min(1, x));

/** Dust that gathers into a project's diagram as it scrolls in, then carries signals through its steps. */
export const FlowParticles: React.FC<{ flow: Flow }> = ({ flow }) => {
  const { t: say } = useLang();
  const ref = useRef<HTMLCanvasElement>(null);

  const setup = useCallback(
    (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      const tall = h > w;
      const small = h < 300;
      const unit = Math.min(w, h) / 400;
      const sprites = Object.fromEntries(Object.entries(COLORS).map(([tint, [color]]) => [tint, glow(color)])) as Record<Tint, HTMLCanvasElement>;

      // The flow runs top to bottom in a tall box, left to right in a wide one
      const sides = Object.values(flow.nodes).map((n) => n.at[1]);
      const first = Math.min(...sides);
      const spread = Math.max(...sides) - first;
      const nodes = Object.fromEntries(
        Object.entries(flow.nodes).map(([id, n]) => {
          const [along, across] = n.at;
          // Tall box: use the full width and leave room for the last label
          const [x, y] = tall ? [0.17 + ((across - first) / spread) * 0.66, 0.02 + along * 0.9] : [along, across];
          return [id, { ...n, x: x * w, y: y * h, along, r: (n.r ?? 34) * unit }];
        })
      );
      const edge = (name: string) => name.split('>').map((id) => nodes[id]);

      // Every speck belongs to one place of the diagram; `along` decides when it arrives
      const specks: { x: number; y: number; along: number; sprite: HTMLCanvasElement; size: number; angle: number; far: number; phase: number }[] = [];
      const add = (x: number, y: number, along: number, tint: Tint, size: number) =>
        specks.push({ x, y, along, sprite: sprites[tint], size, angle: Math.random() * TAU, far: 0.35 + Math.random() * 0.75, phase: Math.random() * TAU });

      Object.values(nodes).forEach((n) => {
        const count = Math.round(40 + n.r * 1.6);
        for (let i = 0; i < count; i++) {
          const a = (i / count) * TAU;
          const r = n.r * (0.96 + Math.random() * 0.08);
          add(n.x + Math.cos(a) * r, n.y + Math.sin(a) * r, n.along, n.tint, 4 + Math.random() * 3);
        }
        const lines = n.icon && !small ? ICONS[n.icon] : []; // too small to read: plain dots
        if (!lines.length) for (let i = 0; i < count / 3; i++) {
          const a = Math.random() * TAU;
          const r = n.r * Math.sqrt(Math.random()) * 0.9;
          add(n.x + Math.cos(a) * r, n.y + Math.sin(a) * r, n.along, n.tint, 4 + Math.random() * 3);
        }
        const size = n.r * 0.5;
        lines.forEach((line) =>
          line.slice(1).forEach(([x1, y1], i) => {
            const [x0, y0] = line[i];
            const steps = Math.max(1, Math.round((Math.hypot(x1 - x0, y1 - y0) * size) / 1.9));
            for (let k = 0; k <= steps; k++) add(n.x + (x0 + ((x1 - x0) * k) / steps) * size, n.y + (y0 + ((y1 - y0) * k) / steps) * size, n.along, n.tint, 4.2);
          })
        );
      });
      const edges = new Set<string>(flow.runs.flatMap((run) => run.steps.flat()));
      edges.forEach((name) => {
        if (edges.has(name.split('>').reverse().join('>')) && name > name.split('>').reverse().join('>')) return; // two-way: one line
        const [a, b] = edge(name);
        const length = Math.hypot(b.x - a.x, b.y - a.y);
        for (let i = 0; i < length / 3; i++) {
          const u = (a.r + 5 + Math.random() * Math.max(0, length - a.r - b.r - 10)) / length;
          add(a.x + (b.x - a.x) * u + (Math.random() - 0.5) * 3, a.y + (b.y - a.y) * u + (Math.random() - 0.5) * 3, a.along + (b.along - a.along) * u, b.tint, 2.5 + Math.random() * 2);
        }
      });

      ctx.font = `500 ${small ? 10 : 12}px ${getComputedStyle(canvas).getPropertyValue('--mono')}`;
      const { font } = ctx;
      const labels = Object.values(nodes).flatMap((n) => {
        if (!n.label) return [];
        // Next to another place in a narrow box, long lines are broken
        const crowded = tall && Object.values(nodes).some((o) => o !== n && Math.abs(o.along - n.along) < 0.15 && o.x !== n.x);
        const [title, ...rest] = say(n.label).split('\n').map((l) => (crowded ? l.replace(/(.{1,13})(\s+|$)/g, '$1\n').trim().split('\n') : [l]));
        return [...title.map((text) => ({ text, color: COLORS[n.tint][1] })), ...rest.flat().map((text) => ({ text, color: '#b9a48c' }))].map((l, i) => {
          const half = ctx.measureText(l.text).width / 2 + 6;
          return { ...l, x: Math.max(half, Math.min(w - half, n.x)), y: n.y + n.r + (small ? 13 : 19) + i * 15, along: n.along };
        });
      });
      const longest = Math.max(...flow.runs.map((run) => run.steps.length)) * STEP + 0.6;

      const blob = (sprite: HTMLCanvasElement, x: number, y: number, size: number, alpha: number) => {
        ctx.globalAlpha = clamp(alpha);
        ctx.drawImage(sprite, x - size / 2, y - size / 2, size, size);
      };

      return (t, _step, still) => {
        const top = canvas.getBoundingClientRect().top;
        // 0 when the diagram enters the screen from below, 1 when it is well in view
        const progress = still ? 1 : clamp((window.innerHeight - top) / (Math.min(window.innerHeight, h) * 0.85));
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'lighter';

        specks.forEach((s) => {
          const there = ease(clamp((progress - 0.12 - s.along * 0.42) / 0.4));
          const angle = s.angle + t * 0.12 + there * 1.2;
          const reach = s.far * Math.max(w, h) * 0.62;
          const x = w / 2 + Math.cos(angle) * reach;
          const y = h / 2 + Math.sin(angle) * reach * 0.8;
          const alive = Math.sin(t * 1.4 + s.phase);
          blob(s.sprite, x + (s.x + alive * 0.6 - x) * there, y + (s.y + alive * 0.6 - y) * there, s.size, 0.45 + 0.3 * there + 0.2 * alive);
        });

        const ready = clamp((progress - 0.92) / 0.08);
        if (ready > 0 && !still) {
          for (let n = Math.floor(t / RUN_EVERY); n >= 0 && n * RUN_EVERY > t - longest; n--) {
            // Spread the runs by their share, always in the same order
            let left = (n * 0.618034) % 1;
            const run = flow.runs.find((r) => (left -= r.share) < 0) ?? flow.runs[0];
            const at = (t - n * RUN_EVERY) / STEP;
            run.steps[Math.floor(at)]?.forEach((name) => {
              const [a, b] = edge(name);
              const u = ease(at % 1);
              blob(sprites[b.tint], a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, small ? 15 : 22, ready);
            });
            // The place a signal has just reached lights up
            const since = at % 1;
            if (since < 0.5) new Set(run.steps[Math.floor(at) - 1]?.map((name) => edge(name)[1])).forEach((b) => blob(sprites[b.tint], b.x, b.y, b.r * 3.6, 0.7 * (1 - since * 2) * ready));
          }
        }

        ctx.globalCompositeOperation = 'source-over';
        ctx.font = font;
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#1f1612';
        ctx.lineWidth = 7;
        ctx.lineJoin = 'round';
        labels.forEach((l) => {
          ctx.globalAlpha = clamp((progress - 0.5 - l.along * 0.42) / 0.12);
          ctx.strokeText(l.text, l.x, l.y); // dark edge, so the dotted lines do not cut through the letters
          ctx.fillStyle = l.color;
          ctx.fillText(l.text, l.x, l.y);
        });
        ctx.globalAlpha = 1;
      };
    },
    [flow, say]
  );
  useCanvasLoop(ref, setup);

  return <canvas ref={ref} className="flow-particles" role="img" aria-label={say(flow.caption)} />;
};
