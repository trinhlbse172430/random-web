import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const BURST_ICONS = ['💖', '❤️', '💕', '🌸', '💗'];

export default function ClickSparkles({ enabled = true }) {
  const [bursts, setBursts] = useState([]);

  useEffect(() => {
    if (!enabled) return;

    const handlePointerDown = (e) => {
      // Avoid cluttering when clicking inside Pikachu cells or inputs
      if (e.target.closest('input, select, textarea')) return;

      const id = Date.now() + Math.random();
      const particles = Array.from({ length: 6 }, (_, idx) => {
        const angle = (Math.PI * 2 * idx) / 6 + (Math.random() - 0.5) * 0.5;
        const dist = 28 + Math.random() * 32;
        return {
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist - 14,
          icon: BURST_ICONS[Math.floor(Math.random() * BURST_ICONS.length)],
          scale: 0.75 + Math.random() * 0.55,
          rotate: (Math.random() - 0.5) * 70,
        };
      });

      setBursts((prev) => [...prev.slice(-8), { id, x: e.clientX, y: e.clientY, particles }]);
      setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 750);
    };

    window.addEventListener('pointerdown', handlePointerDown);
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[200] overflow-hidden">
      <AnimatePresence>
        {bursts.map((burst) => (
          <div
            key={burst.id}
            style={{ left: burst.x, top: burst.y }}
            className="fixed"
          >
            {burst.particles.map((p, idx) => (
              <motion.span
                key={idx}
                initial={{ x: 0, y: 0, opacity: 1, scale: 0.3, rotate: 0 }}
                animate={{
                  x: p.dx,
                  y: p.dy,
                  opacity: 0,
                  scale: p.scale,
                  rotate: p.rotate,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.68, ease: 'easeOut' }}
                className="absolute -translate-x-1/2 -translate-y-1/2 text-sm select-none"
              >
                {p.icon}
              </motion.span>
            ))}
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
