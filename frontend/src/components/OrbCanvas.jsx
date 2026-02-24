// src/components/OrbCanvas.jsx
import { useEffect, useRef } from 'react';

const ORBS = [
  { rx: 0.12, ry: 0.18, r: 130, color: '#1a3a8f', vx: 0.00008, vy: 0.00006, phase: 0   },
  { rx: 0.82, ry: 0.28, r: 150, color: '#3b1a7a', vx: -0.00006, vy: 0.00009, phase: 1.8 },
  { rx: 0.50, ry: 0.72, r: 120, color: '#0f4a70', vx: 0.00007, vy: -0.00007, phase: 3.4 },
  { rx: 0.25, ry: 0.80, r: 100, color: '#6b1248', vx: -0.00009, vy: -0.00006, phase: 5.1 },
  { rx: 0.88, ry: 0.74, r: 110, color: '#104830', vx: 0.00005, vy: 0.00010, phase: 2.6 },
  { rx: 0.60, ry: 0.10, r: 90,  color: '#0a2860', vx: 0.00007, vy: 0.00005, phase: 4.2 },
];

export default function OrbCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let animId;
    let t = 0;

    function resize() {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function draw() {
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      t += 0.18;

      ORBS.forEach(o => {
        const ox = (Math.sin(t * o.vx * 1000 + o.phase) * 0.07 + o.rx) * W;
        const oy = (Math.cos(t * o.vy * 1000 + o.phase) * 0.06 + o.ry) * H;
        const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, o.r);
        g.addColorStop(0,   o.color + '66');
        g.addColorStop(0.5, o.color + '22');
        g.addColorStop(1,   'transparent');
        ctx.beginPath();
        ctx.arc(ox, oy, o.r, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      });

      animId = requestAnimationFrame(draw);
    }
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} className="orb-canvas" />;
}
