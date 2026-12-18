import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { X, Ticket, Plus, RotateCcw, Sparkles, CheckCircle2 } from 'lucide-react';
import { playSound } from '../utils/sound';

const COUPONS_KEY = 'nquynh_date_coupons_v1';

export const DEFAULT_COUPONS = [
  {
    id: 'c1',
    emoji: '🧋',
    title: '1 Ly Trà Sữa Bất Kỳ',
    desc: 'Full topping, size L, anh Trình mua tận tay!',
    gradient: 'from-rose-400 to-pink-500',
    used: false,
    usedAt: null,
  },
  {
    id: 'c2',
    emoji: '🎬',
    title: '1 Buổi Xem Phim Khao Trọn Gói',
    desc: 'Kèm bắp nước vị em bé thích nhất.',
    gradient: 'from-violet-500 to-fuchsia-500',
    used: false,
    usedAt: null,
  },
  {
    id: 'c3',
    emoji: '🥺',
    title: 'Thẻ Tha Lỗi Ngay Lập Tức',
    desc: 'Dùng khi anh Trình lỡ làm em bé giận (miễn cãi!).',
    gradient: 'from-red-500 to-rose-500',
    used: false,
    usedAt: null,
  },
  {
    id: 'c4',
    emoji: '🍜',
    title: '1 Bữa Ăn Tối Tự Chọn',
    desc: 'Hôm nay em bé làm sếp, ăn gì anh Trình cũng chiều.',
    gradient: 'from-amber-400 to-orange-500',
    used: false,
    usedAt: null,
  },
  {
    id: 'c5',
    emoji: '🤗',
    title: '100 Cái Ôm Thật Chặt',
    desc: 'Không giới hạn thời gian, kích hoạt bất cứ lúc nào.',
    gradient: 'from-emerald-400 to-teal-500',
    used: false,
    usedAt: null,
  },
  {
    id: 'c6',
    emoji: '🎁',
    title: '1 Điều Ước Bí Mật',
    desc: 'Bất kỳ điều gì em bé muốn, anh Trình sẽ cố gắng thực hiện!',
    gradient: 'from-indigo-500 to-purple-500',
    used: false,
    usedAt: null,
  },
];

const CUSTOM_GRADIENTS = [
  'from-pink-500 to-rose-400',
  'from-sky-500 to-indigo-500',
  'from-amber-500 to-pink-500',
  'from-teal-400 to-emerald-500',
];

export function loadCoupons() {
  try {
    const saved = JSON.parse(localStorage.getItem(COUPONS_KEY) || 'null');
    if (Array.isArray(saved) && saved.length > 0) return saved;
  } catch {
    // ignore
  }
  return DEFAULT_COUPONS;
}

export function saveCoupons(list) {
  localStorage.setItem(COUPONS_KEY, JSON.stringify(list));
}

export default function DateCouponsModal({
  open,
  coupons,
  onChangeCoupons,
  onClose,
  onToast,
  soundEnabled,
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [newEmoji, setNewEmoji] = useState('💝');
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const unusedCount = coupons.filter((c) => !c.used).length;

  const handleRedeem = (coupon) => {
    if (coupon.used) return;
    const confirmed = window.confirm(
      `Em bé chắc chắn muốn dùng thẻ "${coupon.title}" bây giờ không? 💖`
    );
    if (!confirmed) return;

    const nowStr = new Date().toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

    const next = coupons.map((c) =>
      c.id === coupon.id ? { ...c, used: true, usedAt: nowStr } : c
    );
    onChangeCoupons(next);
    playSound('levelup', soundEnabled);
    confetti({
      particleCount: 80,
      spread: 75,
      origin: { y: 0.55 },
      colors: ['#ff4757', '#ff6b81', '#ffd32a', '#fd79a8', '#ffffff'],
    });
    if (onToast) {
      onToast(`🎟️ Đã kích hoạt thẻ: ${coupon.title}! Chụp màn hình gửi anh Trình nha 💖`);
    }
  };

  const handleAddCoupon = (e) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    const added = {
      id: `custom-${Date.now()}`,
      emoji: newEmoji.trim() || '💝',
      title,
      desc: newDesc.trim() || 'Đặc quyền riêng anh Trình tặng em bé N.Quỳnh ✨',
      gradient: CUSTOM_GRADIENTS[coupons.length % CUSTOM_GRADIENTS.length],
      used: false,
      usedAt: null,
    };
    onChangeCoupons([added, ...coupons]);
    setNewTitle('');
    setNewDesc('');
    setNewEmoji('💝');
    setShowAdd(false);
    playSound('click', soundEnabled);
    if (onToast) onToast(`✨ Đã thêm thẻ mới: ${title}`);
  };

  const handleResetAll = () => {
    const confirmed = window.confirm('Nạp lại tất cả thẻ đặc quyền thành chưa sử dụng nhé?');
    if (!confirmed) return;
    const reset = coupons.map((c) => ({ ...c, used: false, usedAt: null }));
    onChangeCoupons(reset);
    playSound('rescue', soundEnabled);
    if (onToast) onToast('🎁 Anh Trình đã nạp lại đầy đủ thẻ đặc quyền cho em bé!');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[130] bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[88vh] rounded-3xl bg-[#fffaf8]/96 backdrop-blur-xl border border-rose-200 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 text-white flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <Ticket className="w-5 h-5" />
                  <span>Thẻ Đặc Quyền Của Em Bé</span>
                </h3>
                <p className="text-xs text-white/90 mt-0.5">
                  Còn <b>{unusedCount}/{coupons.length}</b> thẻ chưa dùng • Chụp màn hình gửi anh Trình khi dùng nha 💖
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full bg-white/20 hover:bg-white/30 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Action bar */}
            <div className="px-5 py-2.5 bg-rose-50/80 border-b border-rose-100 flex items-center justify-between gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setShowAdd((s) => !s)}
                className="px-3 py-1.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold flex items-center gap-1 shadow-sm transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showAdd ? 'Đóng form' : 'Tạo thêm thẻ mới'}</span>
              </button>

              <button
                type="button"
                onClick={handleResetAll}
                className="px-3 py-1.5 rounded-full bg-white hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold flex items-center gap-1 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Nạp lại tất cả</span>
              </button>
            </div>

            {/* Add new coupon form */}
            <AnimatePresence>
              {showAdd && (
                <motion.form
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  onSubmit={handleAddCoupon}
                  className="px-5 py-3 bg-white border-b border-rose-100 space-y-2 overflow-hidden"
                >
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newEmoji}
                      onChange={(e) => setNewEmoji(e.target.value)}
                      maxLength={4}
                      className="w-14 text-center px-2 py-2 rounded-xl border-2 border-rose-100 focus:border-rose-400 outline-none text-base"
                      placeholder="💝"
                    />
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Tên đặc quyền (vd: 1 buổi đi Đà Lạt...)"
                      className="flex-1 px-3 py-2 rounded-xl border-2 border-rose-100 focus:border-rose-400 outline-none text-sm"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                      placeholder="Mô tả dễ thương (tùy chọn)"
                      className="flex-1 px-3 py-2 rounded-xl border-2 border-rose-100 focus:border-rose-400 outline-none text-sm"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 text-white font-bold text-xs shadow cursor-pointer shrink-0"
                    >
                      Lưu thẻ
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Coupons grid */}
            <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {coupons.map((coupon) => (
                <motion.div
                  key={coupon.id}
                  layout
                  whileHover={!coupon.used ? { y: -3, scale: 1.01 } : {}}
                  className={`relative rounded-2xl overflow-hidden border transition ${
                    coupon.used
                      ? 'bg-gray-100 border-gray-200 opacity-75'
                      : 'bg-white border-rose-100 shadow-md hover:shadow-lg'
                  }`}
                >
                  {/* Ticket top colored banner */}
                  <div
                    className={`px-3.5 py-2.5 bg-gradient-to-r ${
                      coupon.used ? 'from-gray-400 to-gray-500' : coupon.gradient
                    } text-white flex items-center gap-2`}
                  >
                    <span className="text-2xl leading-none">{coupon.emoji}</span>
                    <div className="font-bold text-sm leading-snug">{coupon.title}</div>
                  </div>

                  {/* Perforated dashed divider with ticket notches */}
                  <div className="relative h-0 border-t-2 border-dashed border-rose-200">
                    <span className="absolute -left-2 -top-2 w-4 h-4 rounded-full bg-[#fffaf8]" />
                    <span className="absolute -right-2 -top-2 w-4 h-4 rounded-full bg-[#fffaf8]" />
                  </div>

                  {/* Ticket body */}
                  <div className="p-3.5 flex flex-col justify-between min-h-[104px]">
                    <p className="text-xs text-gray-600 leading-relaxed mb-3">
                      {coupon.desc}
                    </p>

                    {coupon.used ? (
                      <div className="flex items-center justify-between text-[11px] font-bold text-rose-500 bg-rose-50 px-2.5 py-1.5 rounded-xl border border-rose-200">
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> ĐÃ SỬ DỤNG
                        </span>
                        <span className="text-[10px] text-gray-500 font-medium">
                          {coupon.usedAt}
                        </span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRedeem(coupon)}
                        className="w-full py-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 hover:brightness-105 text-white font-bold text-xs shadow flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Sử dụng ngay</span>
                      </button>
                    )}
                  </div>

                  {/* Stamped watermark when used */}
                  {coupon.used && (
                    <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-12 border-2 border-rose-500/60 text-rose-500/60 font-black text-xs px-2.5 py-0.5 rounded-md uppercase tracking-widest">
                      USED 💖
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
