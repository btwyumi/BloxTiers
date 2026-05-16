import { useEffect, useRef } from "react";

const COLORS = [
  "rgba(245,200,66,0.7)",
  "rgba(0,200,220,0.6)",
  "rgba(160,60,240,0.6)",
  "rgba(255,100,40,0.55)",
  "rgba(0,220,160,0.6)",
];

interface Particle {
  el: HTMLDivElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

export function MouseGlow() {
  const glowRef = useRef<HTMLDivElement>(null);
  const particles = useRef<Particle[]>([]);
  const frameRef = useRef<number>(0);
  const mouseRef = useRef({ x: -999, y: -999, active: false });

  useEffect(() => {
    const glow = glowRef.current;
    if (!glow) return;

    const onMove = (e: MouseEvent) => {
      const { clientX: x, clientY: y } = e;
      mouseRef.current = { x, y, active: true };
      if (glow) {
        glow.style.left = `${x}px`;
        glow.style.top  = `${y}px`;
        glow.style.opacity = "1";
      }
      // Spawn a particle
      if (Math.random() < 0.35) spawnParticle(x, y);
    };

    const onLeave = () => {
      mouseRef.current.active = false;
      if (glow) glow.style.opacity = "0";
    };

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseleave", onLeave);

    // Animation loop for particles
    const tick = () => {
      particles.current = particles.current.filter(p => {
        p.life--;
        if (p.life <= 0) { p.el.remove(); return false; }
        const t = 1 - p.life / p.maxLife;
        p.vy -= 0.05;
        p.x += p.vx;
        p.y += p.vy;
        p.el.style.left  = `${p.x}px`;
        p.el.style.top   = `${p.y}px`;
        p.el.style.opacity = String(Math.sin(t * Math.PI) * 0.7);
        p.el.style.transform = `scale(${1 - t * 0.6})`;
        return true;
      });
      frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);

    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(frameRef.current);
      particles.current.forEach(p => p.el.remove());
    };
  }, []);

  function spawnParticle(x: number, y: number) {
    const el = document.createElement("div");
    const size = Math.random() * 6 + 3;
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const life = Math.floor(Math.random() * 40 + 25);
    el.style.cssText = `
      position:fixed; pointer-events:none; border-radius:50%; z-index:9998;
      width:${size}px; height:${size}px;
      background:${color};
      left:${x}px; top:${y}px;
      box-shadow: 0 0 ${size * 2}px ${color};
      transform-origin:center;
    `;
    document.body.appendChild(el);
    particles.current.push({
      el, x, y,
      vx: (Math.random() - 0.5) * 2.5,
      vy: Math.random() * -2 - 0.5,
      life, maxLife: life, size,
    });
  }

  return (
    <div
      ref={glowRef}
      id="mouse-glow"
      style={{ opacity: 0, left: "-999px", top: "-999px" }}
    />
  );
}
