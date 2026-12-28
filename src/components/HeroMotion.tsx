import React, { useCallback, useRef } from 'react';
import { Draw, glow, MotionToggle, useCanvasLoop } from './motion';

// All positions are pixels of the page's painting (1920 x 824). The canvas has that size and the same
// object-fit / object-position, so what is drawn stays on the painted window or lamp at any screen size.
// New painting = new numbers here, nothing else.
const WIDTH = 1920;
const HEIGHT = 824;
const TAU = Math.PI * 2;

type Tint = 'amber' | 'pale';
interface Scene {
  /** Lights: x, y, radius, strength, how fast they breathe, colour */
  lights: [number, number, number, number, number, Tint][];
  /** Window panes with rain behind them, as x, y, x, y... */
  rain?: number[][];
  /** Fireflies turning around a lamp: x, y */
  swirl?: [number, number];
  /** Sun shafts with dust floating down in them: from x, y to x, y, width */
  shafts?: [number, number, number, number, number][];
  /** Falling leaves or petals, between two x positions */
  leaves?: { from: number; to: number; count: number; colors: string[] };
  /** Paths through the stars with signals running along them, as x, y, x, y... */
  signals?: number[][];
}

const HOME_LIGHTS: Scene['lights'] = [[1663, 362, 330, 0.24, 1.3, 'amber']];

// One effect per scene, on top of the breathing lights
const SCENES = {
  'home-morning': { lights: HOME_LIGHTS, swirl: [1663, 362] },
  'home-afternoon': { lights: HOME_LIGHTS },
  'home-night': {
    lights: HOME_LIGHTS,
    rain: [
      [1102, 0, 1248, 0, 1248, 192, 1102, 200],
      [1102, 212, 1248, 206, 1248, 385, 1190, 440, 1170, 500, 1102, 503],
      [1276, 0, 1637, 0, 1637, 285, 1590, 320, 1572, 372, 1637, 384, 1637, 520, 1455, 520, 1436, 440, 1500, 345, 1470, 262, 1384, 205, 1345, 172, 1290, 195, 1276, 240],
      [1664, 0, 1827, 0, 1827, 134, 1664, 146],
      [1664, 158, 1827, 146, 1827, 345, 1770, 296, 1700, 280, 1690, 245, 1664, 245],
      [1860, 0, 1920, 0, 1920, 122, 1860, 128],
      [1860, 140, 1920, 134, 1920, 520, 1860, 520]
    ]
  },
  projects: {
    lights: [[1600, 50, 420, 0.2, 0.7, 'amber']],
    shafts: [[1330, 250, 930, 660, 150], [1790, 250, 1430, 790, 190]]
  },
  education: {
    lights: [[1440, 60, 340, 0.2, 0.6, 'pale']],
    leaves: { from: 560, to: 1920, count: 26, colors: ['#d9a53c', '#c98a2e', '#a9ad4a', '#e0bd5e'] }
  },
  skills: {
    lights: [[1680, 340, 200, 0.16, 0.9, 'amber'], [1102, 159, 46, 0.7, 1.7, 'pale'], [1287, 48, 40, 0.6, 2.3, 'pale'], [1230, 264, 40, 0.6, 1.9, 'pale']],
    signals: [
      [1023, 334, 1077, 268, 1102, 159, 1287, 48, 1428, 7, 1469, 83, 1378, 163, 1336, 199, 1273, 168, 1230, 264],
      [1273, 168, 1102, 159, 1230, 264, 1077, 268],
      [1469, 83, 1378, 163, 1445, 206],
      [1187, 490, 1237, 532, 1337, 538, 1423, 513]
    ]
  },
  contact: {
    lights: [[1375, 245, 200, 0.4, 3.1, 'amber'], [1147, 320, 110, 0.36, 3.7, 'amber'], [1027, 381, 90, 0.34, 4.3, 'amber'], [932, 424, 80, 0.32, 3.4, 'amber']],
    leaves: { from: 1330, to: 1920, count: 16, colors: ['#e0357f', '#c92a6c', '#f05a98'] }
  }
} satisfies Record<string, Scene>;

const many = <T,>(count: number, make: () => T) => Array.from({ length: count }, make);

const paint = (scene: Scene, ctx: CanvasRenderingContext2D): Draw => {
  const tints: Record<Tint, HTMLCanvasElement> = {
    amber: glow('255, 190, 105'),
    pale: glow('255, 236, 200')
  };
  const blob = (tint: Tint, x: number, y: number, size: number, alpha: number) => {
    ctx.globalAlpha = Math.max(0, Math.min(alpha, 1));
    ctx.drawImage(tints[tint], x - size / 2, y - size / 2, size, size);
  };

  const panes = new Path2D();
  scene.rain?.forEach((p) => {
    panes.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) panes.lineTo(p[i], p[i + 1]);
    panes.closePath();
  });
  const left = Math.min(...(scene.rain ?? []).flatMap((p) => p.filter((_, i) => i % 2 === 0)));
  const drops = many(scene.rain ? 130 : 0, () => ({ x: left + Math.random() * (WIDTH - left), y: Math.random() * 560, speed: 420 + Math.random() * 380 }));

  // near: 0 = far away, small and slow; 1 = close, big and following the pointer
  const flies = many(scene.swirl ? 420 : 0, () => {
    const near = Math.random() ** 2;
    return {
      near,
      radius: 60 + 1150 * Math.random() ** 1.6,
      angle: Math.random() * TAU,
      tilt: 0.45 + Math.random() * 0.3,
      size: 7 + near * 22,
      phase: Math.random() * TAU,
      tint: (Math.random() < 0.7 ? 'amber' : 'pale') as Tint
    };
  });
  const motes = (scene.shafts ?? []).flatMap((shaft) =>
    many(110, () => ({ shaft, start: Math.random(), side: Math.random() - 0.5, speed: 0.012 + Math.random() * 0.03, size: 5 + 13 * Math.random() ** 3, phase: Math.random() * TAU }))
  );
  const leaves = many(scene.leaves?.count ?? 0, () => {
    const near = Math.random();
    return {
      near,
      x: scene.leaves!.from + Math.random() * (scene.leaves!.to - scene.leaves!.from),
      y: Math.random() * (HEIGHT + 80),
      size: 6 + near * 9,
      speed: 26 + near * 40,
      phase: Math.random() * TAU,
      color: scene.leaves!.colors[Math.floor(Math.random() * scene.leaves!.colors.length)]
    };
  }).sort((a, b) => a.near - b.near);
  // Each signal path with the length walked at every star
  const routes = (scene.signals ?? []).map((p) => {
    const at = [0];
    for (let i = 2; i < p.length; i += 2) at.push(at[at.length - 1] + Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]));
    return { p, at, length: at[at.length - 1] };
  });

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

    leaves.forEach((l) => {
      const sway = t * 0.9 + l.phase;
      ctx.save();
      ctx.translate(
        l.x + Math.sin(sway) * 38 - eased.x * 60 * l.near,
        ((l.y + t * l.speed) % (HEIGHT + 80)) - 40
      );
      ctx.rotate(Math.cos(sway) * 0.9 + l.phase);
      ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + l.phase))); // turning over in the air
      ctx.globalAlpha = 0.55 + 0.4 * l.near;
      ctx.fillStyle = l.color;
      ctx.beginPath();
      ctx.moveTo(-l.size, 0);
      ctx.quadraticCurveTo(0, -l.size * 0.9, l.size, 0);
      ctx.quadraticCurveTo(0, l.size * 0.9, -l.size, 0);
      ctx.fill();
      ctx.restore();
    });

    ctx.globalCompositeOperation = 'lighter';
    scene.lights.forEach(([x, y, radius, strength, speed, tint]) =>
      blob(tint, x, y, radius * 2, strength * (0.75 + 0.35 * Math.sin(t * speed) * Math.sin(t * speed * 0.37 + 1)))
    );

    routes.forEach(({ p, at, length }, n) => {
      const head = (t * 130 + n * 310) % (length + 420); // the rest between two signals
      for (let i = 0; i < 16; i++) {
        // a bright head with a fading tail
        const walked = head - i * 6;
        if (walked < 0 || walked > length) continue;
        const k = Math.max(1, at.findIndex((d) => d >= walked));
        const u = (walked - at[k - 1]) / (at[k] - at[k - 1]);
        const j = k * 2;
        blob('pale', p[j - 2] + (p[j] - p[j - 2]) * u, p[j - 1] + (p[j + 1] - p[j - 1]) * u, i ? 12 : 30, i ? 0.8 - i * 0.048 : 1);
      }
    });

    motes.forEach((m) => {
      const [x0, y0, x1, y1, width] = m.shaft;
      const life = (m.start + t * m.speed) % 1;
      const side = m.side * width + Math.sin(t * 0.4 + m.phase) * 14;
      blob(
        'pale',
        x0 + (x1 - x0) * life + side - eased.x * m.size * 3,
        y0 + (y1 - y0) * life + side * 0.6,
        m.size,
        Math.sin(life * Math.PI) * (0.45 + 0.4 * Math.sin(t * 0.9 + m.phase))
      );
    });

    const spread = 1 - (1 - Math.min(t / 2.4, 1)) ** 3; // the fireflies first come out of the lamp
    flies.forEach((d) => {
      const [x, y] = scene.swirl!;
      const angle = d.angle + (t * 14) / (d.radius + 140);
      blob(
        d.tint,
        x + Math.cos(angle) * d.radius * spread - eased.x * 130 * d.near,
        y + Math.sin(angle) * d.radius * d.tilt * spread - eased.y * 90 * d.near - window.scrollY * d.near * 0.5,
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
