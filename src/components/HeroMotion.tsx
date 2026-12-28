import React, { useCallback, useRef } from 'react';
import { Draw, glow, MotionToggle, useCanvasLoop } from './motion';

// All positions are pixels of the page's painting (1920 x 824). The canvas has that size and the same
// object-fit / object-position, so what is drawn stays on the painted window or lamp at any screen size.
// New painting = new numbers here, nothing else.
const WIDTH = 1920;
const HEIGHT = 824;
const TAU = Math.PI * 2;

type Tint = 'amber' | 'pale' | 'teal' | 'mist';
type Point = [x: number, y: number];
interface Scene {
  /** Lights: x, y, radius, strength, how fast they breathe, colour */
  lights: [number, number, number, number, number, Tint][];
  /** Window panes with rain behind them, as x, y, x, y... */
  rain?: number[][];
  /** Warm dust turning around a lamp */
  swirl?: Point;
  /** Pollen carried by the wind from left to right */
  wind?: number;
  /** Lake surface that glitters: left, top, right, bottom */
  water?: [number, number, number, number];
  /** Curves on a screen with signals running along them (cubic Bezier) */
  signals?: [Point, Point, Point, Point][];
  /** Rising steam */
  steam?: Point;
  /** Fireplace sparks */
  sparks?: Point;
}

const HOME_LIGHTS: Scene['lights'] = [[1662, 385, 330, 0.22, 1.3, 'amber'], [703, 424, 130, 0.22, 4.2, 'amber']];

const SCENES = {
  // One effect per atmosphere: dawn = fireflies, day = only the light, night = rain
  'home-morning': { lights: HOME_LIGHTS, swirl: [1662, 385] },
  'home-afternoon': { lights: HOME_LIGHTS },
  'home-night': {
    lights: HOME_LIGHTS,
    rain: [
      [956, 122, 977, 70, 1030, 17, 1065, 0, 1309, 0, 1309, 262, 1222, 253, 1170, 288, 1152, 410, 956, 480],
      [1344, 0, 1553, 0, 1553, 314, 1457, 349, 1396, 375, 1352, 314]
    ]
  },
  projects: {
    lights: [[1893, 345, 210, 0.3, 2.6, 'amber'], [270, 297, 420, 0.2, 0.7, 'amber']],
    wind: 240
  },
  education: {
    lights: [[1724, 330, 320, 0.2, 1.1, 'amber'], [1331, 310, 120, 0.16, 0.9, 'amber']],
    water: [960, 362, 1530, 478]
  },
  skills: {
    lights: [[1720, 330, 300, 0.2, 1.6, 'teal'], [852, 300, 170, 0.2, 1.2, 'amber']],
    rain: [
      [715, 0, 855, 0, 855, 235, 800, 300, 730, 300],
      [893, 0, 1204, 0, 1204, 192, 925, 202, 925, 300, 893, 300]
    ],
    signals: [
      [[948, 375], [1030, 279], [1117, 255], [1236, 250]],
      [[948, 375], [1050, 300], [1130, 268], [1236, 262]],
      [[1286, 241], [1326, 323], [1449, 361], [1574, 372]],
      [[1286, 265], [1340, 350], [1460, 372], [1574, 380]]
    ]
  },
  contact: {
    lights: [[1893, 385, 260, 0.34, 5, 'amber'], [1702, 160, 240, 0.16, 1, 'pale'], [1068, 119, 300, 0.16, 0.6, 'amber']],
    steam: [1169, 480],
    sparks: [1893, 420]
  }
} satisfies Record<string, Scene>;

const many = <T,>(count: number, make: () => T) => Array.from({ length: count }, make);

const paint = (scene: Scene, ctx: CanvasRenderingContext2D): Draw => {
  const tints: Record<Tint, HTMLCanvasElement> = {
    amber: glow('255, 190, 105'),
    pale: glow('255, 236, 200'),
    teal: glow('90, 225, 235'),
    mist: glow('235, 228, 220')
  };
  const blob = (tint: Tint, x: number, y: number, size: number, alpha: number) => {
    ctx.globalAlpha = Math.max(0, Math.min(alpha, 1));
    ctx.drawImage(tints[tint], x - size / 2, y - size / 2, size, size);
  };

  const panes = new Path2D();
  scene.rain?.forEach((p) => {
    for (let i = 0; i < p.length; i += 2) panes.lineTo(p[i], p[i + 1]);
    panes.closePath();
  });
  const left = Math.min(...(scene.rain ?? []).flatMap((p) => p.filter((_, i) => i % 2 === 0)));
  const drops = many(scene.rain ? 110 : 0, () => ({ x: left + Math.random() * 640, y: Math.random() * 560, speed: 420 + Math.random() * 380 }));

  // near: 0 = far away, small and slow; 1 = close, big and following the pointer
  const dust = many(scene.swirl ? 420 : scene.wind ?? 0, () => {
    const near = Math.random() ** 2;
    return {
      near,
      x: Math.random() * WIDTH,
      y: Math.random() * HEIGHT,
      radius: 60 + 1150 * Math.random() ** 1.6,
      angle: Math.random() * TAU,
      tilt: 0.45 + Math.random() * 0.3,
      size: 7 + near * 22,
      phase: Math.random() * TAU,
      tint: (Math.random() < 0.7 ? 'amber' : 'pale') as Tint
    };
  });
  const glints = many(scene.water ? 150 : 0, () => ({ x: Math.random(), y: Math.random(), phase: Math.random() * TAU, speed: 0.8 + Math.random() * 1.6 }));
  const puffs = many(scene.steam ? 16 : 0, () => ({ start: Math.random(), phase: Math.random() * TAU }));
  const sparks = many(scene.sparks ? 34 : 0, () => ({ start: Math.random(), side: Math.random() - 0.5, phase: Math.random() * TAU, speed: 0.18 + Math.random() * 0.2 }));

  const eased = { x: 0, y: 0 };
  return (t) => {
    eased.x += (pointer.x - eased.x) * 0.04;
    eased.y += (pointer.y - eased.y) * 0.04;
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    if (drops.length) {
      ctx.save();
      ctx.clip(panes);
      ctx.strokeStyle = 'rgba(190, 225, 235, 0.34)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      drops.forEach((d) => {
        const y = ((d.y + t * d.speed) % 560) - 40;
        ctx.moveTo(d.x, y);
        ctx.lineTo(d.x - 2, y + d.speed * 0.045);
      });
      ctx.stroke();
      ctx.restore();
    }

    if (scene.steam) {
      const [x, y] = scene.steam;
      puffs.forEach((p) => {
        const life = (p.start + t * 0.13) % 1;
        blob('mist', x + Math.sin(life * 5 + p.phase + t * 0.3) * 26 * life, y - life * 190, 34 + life * 90, 0.17 * Math.sin(life * Math.PI));
      });
    }

    ctx.globalCompositeOperation = 'lighter';
    scene.lights.forEach(([x, y, radius, strength, speed, tint]) =>
      blob(tint, x, y, radius * 2, strength * (0.75 + 0.35 * Math.sin(t * speed) * Math.sin(t * speed * 0.37 + 1)))
    );

    if (scene.water) {
      const [x0, y0, x1, y1] = scene.water;
      ctx.fillStyle = 'rgb(255, 214, 150)';
      glints.forEach((g) => {
        ctx.globalAlpha = 0.5 * Math.max(0, Math.sin(t * g.speed + g.phase)) ** 6;
        ctx.fillRect(x0 + g.x * (x1 - x0), y0 + g.y * (y1 - y0), 8 + g.y * 26, 1.5 + g.y * 1.5);
      });
    }

    scene.signals?.forEach(([a, b, c, d], curve) => {
      for (let i = 0; i < 14; i++) {
        // a bright head with a fading tail
        const u = (t * 0.22 + curve * 0.27) % 1.25 - i * 0.012;
        if (u < 0 || u > 1) continue;
        const v = 1 - u;
        const at = (k: 0 | 1) => v ** 3 * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u ** 3 * d[k];
        blob('teal', at(0), at(1), i ? 13 : 30, i ? 0.8 - i * 0.055 : 1);
      }
    });

    if (scene.sparks) {
      const [x, y] = scene.sparks;
      sparks.forEach((s) => {
        const life = (s.start + t * s.speed) % 1;
        blob('amber', x + s.side * 120 + Math.sin(life * 7 + s.phase) * 24 - life * 90, y - life * 330, 13 - life * 6, (1 - life) * 0.95);
      });
    }

    const spread = 1 - (1 - Math.min(t / 2.4, 1)) ** 3; // the dust first flies out of the lamp
    dust.forEach((d) => {
      let { x, y } = d;
      if (scene.swirl) {
        const angle = d.angle + (t * 14) / (d.radius + 140);
        x = scene.swirl[0] + Math.cos(angle) * d.radius * spread;
        y = scene.swirl[1] + Math.sin(angle) * d.radius * d.tilt * spread;
      } else {
        x = (d.x + t * (14 + d.near * 46)) % WIDTH;
        y = d.y + Math.sin(t * 0.5 + d.phase) * 26;
      }
      blob(
        d.tint,
        x - eased.x * 130 * d.near,
        y - eased.y * 90 * d.near - window.scrollY * d.near * 0.5,
        d.size,
        (0.5 + 0.4 * d.near) * (0.6 + 0.4 * Math.sin(t * 1.1 + d.phase))
      );
    });
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  };
};

const pointer = { x: 0, y: 0 };
window.addEventListener(
  'pointermove',
  (e) => {
    pointer.x = e.clientX / window.innerWidth - 0.5;
    pointer.y = e.clientY / window.innerHeight - 0.5;
  },
  { passive: true }
);

/** Brings a page's painting to life. Put it right after the picture. */
export const HeroMotion: React.FC<{ scene: keyof typeof SCENES }> = ({ scene }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useCanvasLoop(ref, useCallback((_canvas, ctx) => paint(SCENES[scene], ctx), [scene]));
  return (
    <>
      <canvas ref={ref} width={WIDTH} height={HEIGHT} className="hero-motion" aria-hidden="true" />
      <MotionToggle />
    </>
  );
};
