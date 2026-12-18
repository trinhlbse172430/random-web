import React, { useEffect, useRef } from 'react';

export default function AmbientParticles({ enabled = true, theme }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const chars = theme?.particleChars || ['❤️', '💖', '💕', '🌸'];
    const dotColor = theme?.dotColor || '#fff9eb';
    const dotGlow = theme?.dotGlow || '#ffe4a3';

    let animId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mouse = { x: -999, y: -999 };
    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);

    const particles = Array.from({ length: 58 }, (_, i) => {
      const isEmoji = i < 16;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: isEmoji ? 12 + Math.random() * 10 : 1.5 + Math.random() * 3,
        vx: (Math.random() - 0.5) * 0.6,
        vy: isEmoji ? 0.6 + Math.random() * 0.9 : 0.4 + Math.random() * 1.1,
        opacity: isEmoji ? 0.55 + Math.random() * 0.35 : 0.35 + Math.random() * 0.55,
        isEmoji,
        char: chars[i % chars.length],
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.02,
      };
    });

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 110 && dist > 1) {
          const force = (110 - dist) / 110;
          p.x += (dx / dist) * force * 2.2;
          p.y += (dy / dist) * force * 1.2;
        }

        p.x += p.vx + Math.sin(p.angle) * 0.35;
        p.y += p.vy;
        p.angle += p.spin;

        if (p.y > height + 30) {
          p.y = -20;
          p.x = Math.random() * width;
        }
        if (p.x > width + 30) p.x = -20;
        if (p.x < -30) p.x = width + 20;

        ctx.save();
        ctx.globalAlpha = p.opacity;
        if (p.isEmoji) {
          ctx.translate(p.x, p.y);
          ctx.rotate(Math.sin(p.angle) * 0.4);
          ctx.font = `${p.r}px serif`;
          ctx.fillText(p.char, -p.r / 2, p.r / 2);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = dotColor;
          ctx.shadowBlur = 8;
          ctx.shadowColor = dotGlow;
          ctx.fill();
        }
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
    };
  }, [enabled, theme]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[2]"
    />
  );
}
