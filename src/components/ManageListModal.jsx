import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus } from 'lucide-react';

const MODE_LABELS = {
  food: 'Món ăn 🍜',
  drink: 'Đồ uống 🧋',
  place: 'Địa điểm 📍',
};

export default function ManageListModal({
  open,
  mode,
  items,
  onAdd,
  onRemove,
  onClose,
}) {
  const [inputVal, setInputVal] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = inputVal.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setInputVal('');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 16 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white/95 rounded-2xl p-5 w-full max-w-sm shadow-2xl border border-rose-100 flex flex-col max-h-[82vh]"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-rose-500">
                Quản lý: {MODE_LABELS[mode]}
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-rose-50 text-gray-500 hover:text-rose-500 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2 mb-3">
              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder="Nhập món / địa điểm mới..."
                className="flex-1 px-3 py-2 text-sm rounded-xl border-2 border-rose-100 focus:border-rose-400 outline-none transition"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 text-white font-bold text-sm shadow hover:brightness-105 active:scale-95 transition flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Thêm
              </button>
            </form>

            <div className="flex flex-wrap gap-2 overflow-y-auto max-h-[45vh] mb-4 pr-1">
              {items.length === 0 ? (
                <p className="text-sm text-gray-400 italic py-4 w-full text-center">
                  Danh sách đang trống...
                </p>
              ) : (
                items.map((item, idx) => (
                  <motion.span
                    layout
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    key={`${item}-${idx}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-sm text-gray-700 font-medium"
                  >
                    {item}
                    <button
                      type="button"
                      onClick={() => onRemove(idx)}
                      className="text-rose-500 hover:text-rose-700 font-bold leading-none cursor-pointer"
                    >
                      ✕
                    </button>
                  </motion.span>
                ))
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm shadow-md active:scale-95 transition cursor-pointer"
            >
              Xong
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
