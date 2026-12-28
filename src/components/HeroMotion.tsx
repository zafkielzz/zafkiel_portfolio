import React, { useEffect, useRef } from 'react';

// All positions are pixels of hero-home.webp. The canvas has the picture's size and the same
// object-fit / object-position, so what is drawn stays on the painted window and lamp at any screen size.
const WIDTH = 1920;
const HEIGHT = 824;
const LAMP = { x: 1662, y: 385 };
const LANTERN = { x: 703, y: 424 };
const PANES = [
  [956, 122, 977, 70, 1030, 17, 1065, 0, 1309, 0, 1309, 262, 1222, 253, 1170, 288, 1152, 410, 956, 480],
  [1344, 0, 1553, 0, 1553, 314, 1457, 349, 1396, 375, 1352, 314]
];

const glow = (color: string) => {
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

/** Rain behind the window, a breathing lamp and warm dust turning slowly in its light. */
export const HeroMotion: React.FC<{ paused: boolean }> = ({ paused }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const clock = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || paused) return;

    const amber = glow('255, 190, 105');
    const pale = glow('255, 236, 200');
    const windows = new Path2D();
    PANES.forEach((p) => {
      for (let i = 0; i < p.length; i += 2) windows.lineTo(p[i], p[i + 1]);
      windows.closePath();
    });

    // near: 0 = far away, small and slow; 1 = close, big and following the pointer
    const dust = Array.from({ length: 420 }, () => {
      const near = Math.random() ** 2;
      return {
        near,
        radius: 60 + 1150 * Math.random() ** 1.6,
        angle: Math.random() * Math.PI * 2,
        tilt: 0.45 + Math.random() * 0.3,
        size: 7 + near * 22,
        phase: Math.random() * Math.PI * 2,
        sprite: Math.random() < 0.7 ? amber : pale
      };
    });
    const rain = Array.from({ length: 110 }, () => ({
      x: 940 + Math.random() * 640,
      y: Math.random() * 520,
      speed: 420 + Math.random() * 380
    }));

    const pointer = { x: 0, y: 0 };
    const eased = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.x = e.clientX / window.innerWidth - 0.5;
      pointer.y = e.clientY / window.innerHeight - 0.5;
    };

    let frame = 0;
    let last = 0;
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const step = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = (clock.current += step);
      eased.x += (pointer.x - eased.x) * 0.04;
      eased.y += (pointer.y - eased.y) * 0.04;
      const spread = 1 - (1 - Math.min(t / 2.4, 1)) ** 3; // the dust first flies out of the lamp

      ctx.clearRect(0, 0, WIDTH, HEIGHT);

      ctx.save();
      ctx.clip(windows);
      ctx.strokeStyle = 'rgba(190, 225, 235, 0.34)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      rain.forEach((d) => {
        const y = ((d.y + t * d.speed) % 560) - 40;
        ctx.moveTo(d.x, y);
        ctx.lineTo(d.x - 2, y + d.speed * 0.045);
      });
      ctx.stroke();
      ctx.restore();

      ctx.globalCompositeOperation = 'lighter';
      const breath = 0.5 + 0.5 * Math.sin(t * 1.3) * Math.sin(t * 0.47 + 1);
      ctx.globalAlpha = 0.16 + 0.12 * breath;
      ctx.drawImage(amber, LAMP.x - 330, LAMP.y - 250, 660, 560);
      ctx.globalAlpha = 0.14 + 0.16 * (0.5 + 0.5 * Math.sin(t * 5.1) * Math.sin(t * 3.3));
      ctx.drawImage(amber, LANTERN.x - 130, LANTERN.y - 130, 260, 260);

      dust.forEach((d) => {
        const angle = d.angle + (t * 14) / (d.radius + 140);
        const x = LAMP.x + Math.cos(angle) * d.radius * spread - eased.x * 130 * d.near;
        const y = LAMP.y + Math.sin(angle) * d.radius * d.tilt * spread - eased.y * 90 * d.near - window.scrollY * d.near * 0.5;
        ctx.globalAlpha = (0.5 + 0.4 * d.near) * (0.6 + 0.4 * Math.sin(t * 1.1 + d.phase));
        ctx.drawImage(d.sprite, x - d.size / 2, y - d.size / 2, d.size, d.size);
      });
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    };

    // Nothing runs while the hero is scrolled away
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    });
    observer.observe(canvas);
    window.addEventListener('pointermove', onPointer, { passive: true });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onPointer);
    };
  }, [paused]);

  return <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} className="hero-photo-image hero-motion" aria-hidden="true" />;
};
