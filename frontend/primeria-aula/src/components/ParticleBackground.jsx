import React, { useEffect, useRef } from "react";

export function ParticleBackground({
  count = 115,
  burstEvery = 1900,
  enabled = true,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!enabled) return undefined;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return undefined;

    let width = 0;
    let height = 0;
    let frame = 0;
    let lastBurst = 0;
    let particles = [];
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const makeParticle = (x = Math.random() * width, y = Math.random() * height, burst = false) => {
      const angle = Math.random() * Math.PI * 2;
      const speed = burst ? Math.random() * 1.7 + 0.35 : Math.random() * 0.35 + 0.08;
      return {
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: burst ? 1 : Math.random() * 0.55 + 0.45,
        decay: burst ? Math.random() * 0.009 + 0.004 : Math.random() * 0.0018 + 0.0005,
        size: burst ? Math.random() * 1.8 + 0.5 : Math.random() * 1.25 + 0.25,
      };
    };

    const seed = () => {
      particles = Array.from({ length: count }, () => makeParticle());
    };

    const animate = (time) => {
      ctx.clearRect(0, 0, width, height);

      if (time - lastBurst > burstEvery) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        for (let i = 0; i < 14; i += 1) particles.push(makeParticle(x, y, true));
        lastBurst = time;
      }

      particles = particles.filter((p) => p.life > 0);
      while (particles.length < count) particles.push(makeParticle());

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;
        p.vx *= 0.997;
        p.vy *= 0.997;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life) * 0.82;
        ctx.fillStyle = "#fff";
        ctx.shadowColor = "#fff";
        ctx.shadowBlur = p.size * 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      frame = time;
      rafId = window.requestAnimationFrame(animate);
    };

    resize();
    seed();
    window.addEventListener("resize", resize, { passive: true });
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      particles = [];
      ctx.clearRect(0, 0, width, height);
    };
  }, [count, burstEvery, enabled]);

  if (!enabled) return null;
  return <canvas ref={canvasRef} className="dj-particle-canvas" aria-hidden="true" />;
}

export default ParticleBackground;
