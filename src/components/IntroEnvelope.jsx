import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Heart } from 'lucide-react';

const FLOATING_HEARTS = [
  { x: -75, y: -135, delay: 0.15, scale: 1.1, icon: '💖' },
  { x: -35, y: -165, delay: 0.22, scale: 0.9, icon: '💕' },
  { x: 0, y: -180, delay: 0.18, scale: 1.3, icon: '❤️' },
  { x: 40, y: -160, delay: 0.25, scale: 0.95, icon: '💗' },
  { x: 80, y: -130, delay: 0.2, scale: 1.15, icon: '💖' },
  { x: -55, y: -110, delay: 0.3, scale: 0.85, icon: '🌸' },
  { x: 60, y: -115, delay: 0.28, scale: 0.85, icon: '💕' },
];

export default function IntroEnvelope({ onOpen }) {
  const [opening, setOpening] = useState(false);

  const handleOpenGift = () => {
    if (opening) return;
    setOpening(true);

    // Dual-side celebratory confetti
    const colors = ['#ff4757', '#ff6b81', '#ffd32a', '#fd79a8', '#ffffff'];
    setTimeout(() => {
      confetti({
        particleCount: 65,
        angle: 60,
        spread: 65,
        origin: { x: 0.1, y: 0.6 },
        colors,
      });
      confetti({
        particleCount: 65,
        angle: 120,
        spread: 65,
        origin: { x: 0.9, y: 0.6 },
        colors,
      });
    }, 280);

    // Give N.Quỳnh time to enjoy the popped-out letter before entering main app
    setTimeout(() => {
      onOpen();
    }, 1850);
  };

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.6, ease: 'easeInOut' }}
      className="fixed inset-0 z-[300] flex flex-col items-center justify-center p-6 bg-gradient-to-br from-[#2a1218] via-[#1c0f13] to-[#2e1a12] overflow-hidden"
    >
      {/* Ambient glowing circles */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-rose-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-amber-400/15 blur-3xl" />

      <motion.div
        initial={{ scale: 0.88, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative z-10 flex flex-col items-center text-center max-w-sm w-full"
      >
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-amber-200 text-xs font-semibold mb-14">
          <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
          <span>Có một món quà nhỏ dành riêng cho em bé</span>
        </div>

        {/* 3D Layered Envelope Container (NO overflow-hidden so letter rises out!) */}
        <div
          style={{ perspective: 1000 }}
          onClick={handleOpenGift}
          className="relative w-72 h-44 cursor-pointer select-none group"
        >
          {/* Envelope Back Base */}
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#ffd6e0] to-[#ffb3c6] shadow-[0_25px_65px_rgba(255,71,87,0.42)] border border-white/70 z-0" />

          {/* Floating Hearts Bursting Out */}
          <AnimatePresence>
            {opening &&
              FLOATING_HEARTS.map((h, i) => (
                <motion.span
                  key={i}
                  initial={{ x: 0, y: 0, opacity: 0, scale: 0.3 }}
                  animate={{
                    x: h.x,
                    y: h.y,
                    opacity: [0, 1, 1, 0],
                    scale: h.scale,
                    rotate: (i % 2 === 0 ? 1 : -1) * 18,
                  }}
                  transition={{
                    duration: 1.35,
                    delay: h.delay,
                    ease: 'easeOut',
                  }}
                  className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-xl z-40"
                >
                  {h.icon}
                </motion.span>
              ))}
          </AnimatePresence>

          {/* The Letter Rising Smoothly Out of the Envelope */}
          <motion.div
            initial={{ y: 8, scale: 0.92, opacity: 0.9 }}
            animate={
              opening
                ? {
                    y: -86,
                    scale: 1.07,
                    opacity: 1,
                    boxShadow: '0 22px 45px rgba(255, 71, 87, 0.35), 0 0 28px rgba(255, 211, 42, 0.4)',
                  }
                : { y: 8, scale: 0.92, opacity: 0.95 }
            }
            transition={{
              delay: opening ? 0.25 : 0,
              duration: 0.75,
              type: 'spring',
              stiffness: 110,
              damping: 14,
            }}
            className={`absolute inset-x-4 top-3 h-36 rounded-2xl bg-gradient-to-b from-white via-[#fff9fa] to-[#fff0f3] border-2 border-rose-200 flex flex-col items-center justify-center px-4 text-center ${
              opening ? 'z-30' : 'z-10'
            }`}
          >
            <div className="w-10 h-1 rounded-full bg-rose-200/80 mb-2.5" />
            <motion.p
              animate={opening ? { scale: [0.95, 1.06, 1] } : {}}
              transition={{ delay: 0.6, duration: 0.55 }}
              className="text-rose-500 font-extrabold text-base sm:text-lg leading-snug drop-shadow-sm"
            >
              💖 CK yêu VK nhiều lém... 💖
            </motion.p>
            <p className="text-[11px] text-rose-400/90 font-semibold mt-1.5">
              — Anh Trình gửi em bé N.Quỳnh —
            </p>
          </motion.div>

          {/* Envelope Front Pocket (Left + Right + Bottom Fold) */}
          <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden z-20">
            {/* Left triangle */}
            <div className="absolute inset-0 bg-[#ffe4eb] [clip-path:polygon(0_0,52%_52%,0_100%)]" />
            {/* Right triangle */}
            <div className="absolute inset-0 bg-[#ffdae4] [clip-path:polygon(100%_0,48%_52%,100%_100%)]" />
            {/* Bottom triangle */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#ffc7d6] to-[#ffeaf0] [clip-path:polygon(0_100%,50%_46%,100%_100%)] border-t border-white/60" />
          </div>

          {/* 3D Top Flap */}
          <motion.div
            animate={opening ? { rotateX: -180 } : { rotateX: 0 }}
            transition={{ duration: 0.5, ease: 'easeInOut' }}
            style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
            className={`pointer-events-none absolute top-0 left-0 right-0 h-28 rounded-t-2xl overflow-hidden ${
              opening ? 'z-0' : 'z-30'
            }`}
          >
            <div className="w-full h-full bg-gradient-to-b from-[#ffbfd0] to-[#ff9fb8] [clip-path:polygon(0_0,100%_0,50%_100%)] shadow-md" />
          </motion.div>

          {/* Wax Heart Seal (centered cleanly via flex wrapper so scale doesn't shift it!) */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-40">
            <motion.div
              animate={
                opening
                  ? { scale: 0, opacity: 0, rotate: 90 }
                  : { scale: [1, 1.1, 1] }
              }
              transition={
                opening
                  ? { duration: 0.25 }
                  : { repeat: Infinity, duration: 1.8, ease: 'easeInOut' }
              }
              className="w-14 h-14 rounded-full bg-gradient-to-br from-rose-500 to-pink-600 shadow-[0_6px_22px_rgba(244,63,94,0.65)] border-2 border-rose-200 flex items-center justify-center"
            >
              <Heart className="w-7 h-7 text-white fill-white" />
            </motion.div>
          </div>
        </div>

        <h2 className="mt-7 text-xl sm:text-2xl font-bold text-white tracking-tight">
          Gửi em bé N.Quỳnh 💌
        </h2>
        <p className="mt-2 text-sm text-rose-100/80">
          Chạm vào phong thư để mở quà & bật nhạc nền nhé!
        </p>

        <motion.button
          type="button"
          onClick={handleOpenGift}
          disabled={opening}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="mt-6 px-7 py-3 rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 text-white font-bold text-sm shadow-[0_10px_28px_rgba(244,63,94,0.45)] cursor-pointer disabled:opacity-75"
        >
          {opening ? '💌 Đang mở thư...' : '🎁 Mở quà từ anh Trình'}
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
