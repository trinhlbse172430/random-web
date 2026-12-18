import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Heart, Sparkles } from 'lucide-react';

export default function IntroEnvelope({ onOpen }) {
  const [opening, setOpening] = useState(false);

  const handleOpenGift = () => {
    if (opening) return;
    setOpening(true);

    confetti({
      particleCount: 80,
      spread: 85,
      origin: { y: 0.55 },
      colors: ['#ff4757', '#ff6b81', '#ffd32a', '#fd79a8', '#ffffff'],
    });

    setTimeout(() => {
      onOpen();
    }, 650);
  };

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.06 }}
      transition={{ duration: 0.55, ease: 'easeInOut' }}
      className="fixed inset-0 z-[300] flex flex-col items-center justify-center p-6 bg-gradient-to-br from-[#2a1218] via-[#1c0f13] to-[#2e1a12] overflow-hidden"
    >
      {/* Ambient glowing circles */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-rose-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-amber-400/15 blur-3xl" />

      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative z-10 flex flex-col items-center text-center max-w-sm w-full"
      >
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-amber-200 text-xs font-semibold mb-6">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>Có một món quà nhỏ dành riêng cho em bé</span>
        </div>

        {/* Interactive Envelope */}
        <motion.button
          type="button"
          onClick={handleOpenGift}
          whileHover={{ scale: 1.04, y: -4 }}
          whileTap={{ scale: 0.96 }}
          className="relative w-64 h-44 rounded-2xl bg-gradient-to-br from-[#fff5f7] to-[#ffe1e8] shadow-[0_25px_60px_rgba(255,71,87,0.38)] border-2 border-white/80 cursor-pointer flex items-center justify-center overflow-hidden group"
        >
          {/* Envelope top flap */}
          <motion.div
            animate={opening ? { rotateX: 180, opacity: 0.3 } : { rotateX: 0 }}
            transition={{ duration: 0.55 }}
            style={{ transformOrigin: 'top center' }}
            className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-[#ffd1dc] to-[#ffb8c9] [clip-path:polygon(0_0,100%_0,50%_100%)] shadow-md z-10"
          />

          {/* Letter peeking out on open */}
          <AnimatePresence>
            {opening && (
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: -22, opacity: 1 }}
                transition={{ duration: 0.45 }}
                className="absolute inset-x-5 top-4 h-28 rounded-xl bg-white shadow-md flex flex-col items-center justify-center z-0 border border-rose-100"
              >
                <span className="text-rose-500 font-bold text-sm">💖 Yêu N.Quỳnh 💖</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Wax heart seal */}
          <motion.div
            animate={
              opening
                ? { scale: 0, opacity: 0 }
                : { scale: [1, 1.12, 1] }
            }
            transition={
              opening
                ? { duration: 0.25 }
                : { repeat: Infinity, duration: 1.8, ease: 'easeInOut' }
            }
            className="relative z-20 w-14 h-14 rounded-full bg-gradient-to-br from-rose-500 to-pink-600 shadow-[0_6px_20px_rgba(244,63,94,0.6)] border-2 border-rose-200 flex items-center justify-center"
          >
            <Heart className="w-7 h-7 text-white fill-white" />
          </motion.div>
        </motion.button>

        <h2 className="mt-7 text-xl sm:text-2xl font-bold text-white tracking-tight">
          Gửi em bé N.Quỳnh 💌
        </h2>
        <p className="mt-2 text-sm text-rose-100/80">
          Chạm vào phong thư để mở quà & bật nhạc nền nhé!
        </p>

        <motion.button
          type="button"
          onClick={handleOpenGift}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="mt-6 px-7 py-3 rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 text-white font-bold text-sm shadow-[0_10px_28px_rgba(244,63,94,0.45)] cursor-pointer"
        >
          🎁 Mở quà từ anh Trình
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
