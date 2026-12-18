import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Settings2, Dices, Gamepad2, Ticket } from 'lucide-react';
import { playSound } from '../utils/sound';

const SWEET_QUOTES = [
  'Hôm nay em bé xinh lắm đó nha 💖',
  'Ăn gì cũng được, miễn là đi cùng em 💕',
  'Anh Trình luôn sẵn sàng chiều ý em bé 🥰',
  'Chơi Pikachu phá kỷ lục nhận thưởng nha ⚡',
];

export default function SpinWheelCard({
  mode,
  setMode,
  list,
  onOpenManage,
  onOpenGame,
  onOpenCoupons,
  unusedCouponsCount,
  onToast,
  soundEnabled,
  theme,
}) {
  const [wish, setWish] = useState('');
  const [result, setResult] = useState('Kết quả hiện ở đây');
  const [resultType, setResultType] = useState('idle');
  const [isSpinning, setIsSpinning] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setQuoteIdx((prev) => (prev + 1) % SWEET_QUOTES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const fireDualConfetti = () => {
    const colors = ['#ff4757', '#ff6b81', '#ffd32a', '#00cec9', '#fd79a8', '#fff'];
    confetti({
      particleCount: 55,
      angle: 60,
      spread: 60,
      origin: { x: 0.05, y: 0.65 },
      colors,
    });
    confetti({
      particleCount: 55,
      angle: 120,
      spread: 60,
      origin: { x: 0.95, y: 0.65 },
      colors,
    });
  };

  const handleSpin = () => {
    if (isSpinning) return;
    const trimmedWish = wish.trim();

    if (trimmedWish !== '') {
      playSound('levelup', soundEnabled);
      setResult(`💖 ${trimmedWish} 💖`);
      setResultType('wish');
      fireDualConfetti();
      return;
    }

    if (!list || list.length === 0) {
      onToast("Danh sách đang trống! Hãy bấm 'Sửa list' để thêm nhé.");
      return;
    }

    setIsSpinning(true);
    setResultType('spinning');
    let count = 0;

    const interval = setInterval(() => {
      const randomItem = list[Math.floor(Math.random() * list.length)];
      setResult(randomItem);
      playSound('click', soundEnabled);

      if (++count >= 18) {
        clearInterval(interval);
        const chosen = list[Math.floor(Math.random() * list.length)];
        setResult(`🎉 ${chosen} 🎉`);
        setResultType('chosen');
        setIsSpinning(false);
        playSound('levelup', soundEnabled);
        fireDualConfetti();
      }
    }, 60);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, ease: 'easeOut' }}
      className={`w-full max-w-[420px] rounded-[26px] p-6 sm:p-7 backdrop-blur-xl border shadow-[0_24px_60px_rgba(0,0,0,0.38)] text-center transition-colors duration-500 ${theme.cardBg}`}
    >
      <h1 className={`text-[1.22rem] sm:text-[1.32rem] whitespace-nowrap font-bold mb-1 tracking-tight transition-colors duration-500 ${theme.headingColor}`}>
        ❤️ Chào mừng em bé N.Quỳnh ❤️
      </h1>

      {/* Câu ngọt ngào tự đổi */}
      <div className="h-6 mb-4 flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.p
            key={quoteIdx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
            className={`text-xs font-semibold ${theme.quoteColor}`}
          >
            {SWEET_QUOTES[quoteIdx]}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Chọn chủ đề */}
      <div className="mb-4 text-left">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <label htmlFor="mode" className="text-sm font-bold text-[#3d2c2e]">
            Em bé của anh Trình đang phân vân chuyện gì?
          </label>
          <button
            type="button"
            onClick={onOpenManage}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-500 border border-rose-200 text-xs font-bold shrink-0 transition cursor-pointer"
          >
            <Settings2 className="w-3.5 h-3.5" />
            Sửa list
          </button>
        </div>

        <select
          id="mode"
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border-2 border-rose-100 focus:border-rose-400 bg-white/95 text-[#2d2223] font-semibold text-sm sm:text-base outline-none transition"
        >
          <option value="food">🍜 Hôm nay ăn gì với anh Trình?</option>
          <option value="drink">🧋 Hôm nay uống gì với anh Trình?</option>
          <option value="place">📍 Hôm nay đi đâu với anh Trình?</option>
        </select>
      </div>

      {/* Nguyện vọng 1 */}
      <div className="mb-5 text-left">
        <label htmlFor="wish" className="block text-sm font-bold text-[#3d2c2e] mb-1.5">
          Nguyện vọng 1 (Nếu có):
        </label>
        <input
          id="wish"
          type="text"
          value={wish}
          onChange={(e) => setWish(e.target.value)}
          placeholder="Ví dụ: Trà sữa chôm chôm"
          className="w-full px-3.5 py-2.5 rounded-xl border-2 border-rose-100 focus:border-rose-400 bg-white/95 text-[#2d2223] text-sm sm:text-base outline-none transition"
        />
        <p className="text-xs font-semibold text-rose-600 mt-1.5">
          *Nếu điền ô này, anh Trình chắc chắn sẽ chiều ý em bé.
        </p>
      </div>

      {/* Nút hành động */}
      <div className="space-y-2.5">
        <motion.button
          type="button"
          whileHover={{ scale: 1.025, y: -1 }}
          whileTap={{ scale: 0.96 }}
          onClick={handleSpin}
          disabled={isSpinning}
          className={`relative overflow-hidden w-full py-3.5 px-6 rounded-full bg-gradient-to-r text-white font-bold text-base flex items-center justify-center gap-2 cursor-pointer disabled:opacity-80 group ${theme.primaryBtn}`}
        >
          {/* Shimmer sweep */}
          <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
          <Dices className={`w-5 h-5 ${isSpinning ? 'animate-spin' : ''}`} />
          <span>{isSpinning ? 'ĐANG CHỌN MÓN...' : 'CHỐT ĐƠN!'}</span>
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ scale: 1.025, y: -1 }}
          whileTap={{ scale: 0.96 }}
          onClick={onOpenGame}
          className={`w-full py-3 px-5 rounded-full bg-gradient-to-r text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer ${theme.gameBtn}`}
        >
          <Gamepad2 className="w-5 h-5" />
          <span>⚡ Chơi Game Pikachu Cổ Điển</span>
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ scale: 1.025, y: -1 }}
          whileTap={{ scale: 0.96 }}
          onClick={onOpenCoupons}
          className="w-full py-2.5 px-5 rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 text-white font-bold text-sm shadow-[0_6px_18px_rgba(251,146,60,0.35)] flex items-center justify-center gap-2 cursor-pointer"
        >
          <Ticket className="w-4 h-4" />
          <span>🎟️ Thẻ Đặc Quyền Hẹn Hò ({unusedCouponsCount})</span>
        </motion.button>
      </div>

      {/* Kết quả kiểu Slot-machine */}
      <div className="mt-5 min-h-[60px] flex items-center justify-center rounded-2xl bg-rose-50/95 border-2 border-dashed border-rose-200 px-3 py-2 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={result}
            initial={isSpinning ? { y: 18, opacity: 0 } : { scale: 0.72, opacity: 0 }}
            animate={isSpinning ? { y: 0, opacity: 1 } : { scale: 1, opacity: 1 }}
            exit={isSpinning ? { y: -18, opacity: 0 } : { scale: 0.85, opacity: 0 }}
            transition={
              isSpinning
                ? { duration: 0.05 }
                : { type: 'spring', stiffness: 360, damping: 18 }
            }
            className={`text-lg sm:text-xl font-bold break-words ${
              resultType === 'wish'
                ? 'text-rose-500'
                : resultType === 'chosen'
                ? 'text-emerald-600'
                : 'text-[#3d2c2e]'
            }`}
          >
            {result}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
