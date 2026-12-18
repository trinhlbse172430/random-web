import React, { useState, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
  CalendarHeart,
  Sparkles,
  RotateCw,
  Heart,
  Pencil,
  Check,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
} from 'lucide-react';

const LOVE_DATE_KEY = 'nquynh_love_start_date';
const LOVE_LETTER_KEY = 'nquynh_love_letter';

const DEFAULT_LETTER =
  'Gửi em bé N.Quỳnh 💖\n\nCảm ơn em vì đã luôn ở bên cạnh anh Trình. Dù hôm nay ăn gì, uống gì hay đi đâu, chỉ cần có em đi cùng là anh thấy vui nhất rồi.\n\nChúc em bé của anh lúc nào cũng xinh đẹp, bình an và cười thật nhiều nha! ✨';

function calcDaysTogether(dateStr) {
  if (!dateStr) return null;
  const start = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(start.getTime())) return null;
  const now = new Date();
  const diff = Math.floor((now - start) / (1000 * 60 * 60 * 24));
  return diff >= 0 ? diff + 1 : 0;
}

function isoToDMY(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function dmyToIso(dmy) {
  const m = dmy.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const day = parseInt(m[1], 10);
  const month = parseInt(m[2], 10);
  const year = parseInt(m[3], 10);
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900 || year > 2100) return null;
  const dt = new Date(year, month - 1, day);
  if (dt.getFullYear() !== year || dt.getMonth() !== month - 1 || dt.getDate() !== day) return null;
  const dd = String(day).padStart(2, '0');
  const mm = String(month).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

function formatDMYInput(raw) {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export default function PhotoHeroCard({
  photos,
  activeIndex,
  onChangeIndex,
  onAddPhoto,
  theme,
}) {
  const [loveDate, setLoveDate] = useState(
    () => localStorage.getItem(LOVE_DATE_KEY) || ''
  );
  const [draftDate, setDraftDate] = useState(() => isoToDMY(localStorage.getItem(LOVE_DATE_KEY) || ''));
  const [dateError, setDateError] = useState(false);
  const [editingDate, setEditingDate] = useState(false);
  const [flipped, setFlipped] = useState(false);

  const [letter, setLetter] = useState(
    () => localStorage.getItem(LOVE_LETTER_KEY) || DEFAULT_LETTER
  );
  const [editingLetter, setEditingLetter] = useState(false);
  const [draftLetter, setDraftLetter] = useState(letter);

  const fileInputRef = useRef(null);

  // 3D Tilt Motion Values
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 180, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 180, damping: 20 });

  const rotateX = useTransform(smoothY, [0, 1], [10, -10]);
  const rotateY = useTransform(smoothX, [0, 1], [-10, 10]);
  const glareX = useTransform(smoothX, [0, 1], ['0%', '100%']);
  const glareY = useTransform(smoothY, [0, 1], ['0%', '100%']);

  const handleMouseMove = (e) => {
    if (flipped) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const daysTogether = calcDaysTogether(loveDate);
  const currentPhoto = photos[activeIndex] || photos[0];

  const handlePrev = (e) => {
    e.stopPropagation();
    onChangeIndex((activeIndex - 1 + photos.length) % photos.length);
  };

  const handleNext = (e) => {
    e.stopPropagation();
    onChangeIndex((activeIndex + 1) % photos.length);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onAddPhoto({
          src: reader.result,
          caption: '✨ Kỷ niệm đẹp của 2 đứa ✨',
          tag: `Ảnh #${photos.length + 1}`,
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveDate = (e) => {
    if (e) e.preventDefault();
    if (!draftDate.trim()) {
      setLoveDate('');
      localStorage.removeItem(LOVE_DATE_KEY);
      setDateError(false);
      setEditingDate(false);
      return;
    }
    const iso = dmyToIso(draftDate);
    if (!iso) {
      setDateError(true);
      return;
    }
    setDateError(false);
    setLoveDate(iso);
    localStorage.setItem(LOVE_DATE_KEY, iso);
    setEditingDate(false);
  };

  const handleSaveLetter = () => {
    const clean = draftLetter.trim() || DEFAULT_LETTER;
    setLetter(clean);
    localStorage.setItem(LOVE_LETTER_KEY, clean);
    setEditingLetter(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, ease: 'easeOut' }}
      style={{ perspective: 1100 }}
      className="w-[310px] sm:w-[375px] max-w-full shrink-0"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <motion.div
        style={{
          rotateX: flipped ? 0 : rotateX,
          rotateY: flipped ? 180 : rotateY,
          transformStyle: 'preserve-3d',
        }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 140, damping: 18 }}
        className="relative w-full"
      >
        {/* FRONT SIDE: Polaroid 3D Photo Album */}
        <div
          style={{ backfaceVisibility: 'hidden' }}
          className={`relative rounded-[26px] p-3 pb-4 bg-white/15 backdrop-blur-xl border border-white/45 transition-shadow duration-500 ${theme.polaroidGlow}`}
        >
          {/* Soft holographic glare */}
          <motion.div
            className="pointer-events-none absolute inset-0 rounded-[26px] opacity-35"
            style={{
              background: useTransform(
                [glareX, glareY],
                ([x, y]) =>
                  `radial-gradient(circle at ${x} ${y}, rgba(255,245,220,0.65) 0%, transparent 60%)`
              ),
            }}
          />

          <div className="relative overflow-hidden rounded-[18px] shadow-lg group bg-black/20">
            <AnimatePresence mode="wait">
              <motion.img
                key={currentPhoto.src}
                src={currentPhoto.src}
                alt={currentPhoto.tag || 'Em bé N.Quỳnh'}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.35 }}
                className="w-full aspect-square object-cover block"
              />
            </AnimatePresence>

            {/* Top left badge */}
            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md text-amber-100 text-xs font-semibold flex items-center gap-1 border border-white/25">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{currentPhoto.tag || 'Em bé N.Quỳnh'}</span>
            </div>

            {/* Top right: Add photo to album */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute top-3 right-3 p-1.5 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md text-white border border-white/25 transition cursor-pointer"
              title="Thêm ảnh vào album kỷ niệm"
            >
              <ImagePlus className="w-4 h-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Prev / Next arrows when > 1 photo */}
            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 hover:bg-black/65 text-white flex items-center justify-center backdrop-blur-md border border-white/25 transition cursor-pointer"
                  aria-label="Ảnh trước"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 hover:bg-black/65 text-white flex items-center justify-center backdrop-blur-md border border-white/25 transition cursor-pointer"
                  aria-label="Ảnh tiếp"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}

            {/* Flip button */}
            <button
              type="button"
              onClick={() => setFlipped(true)}
              className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-rose-500/85 hover:bg-rose-500 backdrop-blur-md text-white text-xs font-bold flex items-center gap-1.5 shadow-lg border border-white/30 transition cursor-pointer active:scale-95"
              title="Lật mặt sau đọc thư tay"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Lật xem thư 💌</span>
            </button>

            {/* Dots indicator */}
            {photos.length > 1 && (
              <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2 py-1 rounded-full bg-black/35 backdrop-blur-sm">
                {photos.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onChangeIndex(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === activeIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/50'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="mt-3 text-center relative z-10">
            <p className="text-[#fff6e9] font-bold text-base drop-shadow">
              {currentPhoto.caption}
            </p>

            {/* Đếm ngày yêu */}
            <div className="mt-2 flex items-center justify-center">
              {editingDate ? (
                <form
                  onSubmit={handleSaveDate}
                  className={`flex items-center gap-1.5 bg-white/95 px-2.5 py-1 rounded-full shadow border ${
                    dateError ? 'border-red-500 ring-2 ring-red-300' : 'border-transparent'
                  }`}
                >
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={10}
                    value={draftDate}
                    onChange={(e) => {
                      setDateError(false);
                      setDraftDate(formatDMYInput(e.target.value));
                    }}
                    placeholder="dd/mm/yyyy"
                    autoFocus
                    className="w-[86px] text-center text-xs text-rose-700 font-bold bg-transparent outline-none placeholder-rose-300"
                  />
                  <button
                    type="submit"
                    className="px-2 py-0.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-bold flex items-center gap-0.5 cursor-pointer transition"
                    title="Lưu ngày kỷ niệm"
                  >
                    <Check className="w-3 h-3" /> Lưu
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDateError(false);
                      setDraftDate(isoToDMY(loveDate));
                      setEditingDate(false);
                    }}
                    className="text-xs text-gray-400 hover:text-rose-600 font-bold px-1 cursor-pointer"
                    title="Hủy"
                  >
                    ✕
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setDateError(false);
                    setDraftDate(isoToDMY(loveDate));
                    setEditingDate(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 text-amber-50 text-xs font-semibold border border-white/30 transition cursor-pointer"
                  title="Bấm để đặt ngày kỷ niệm"
                >
                  <CalendarHeart className="w-3.5 h-3.5 text-rose-300" />
                  {daysTogether !== null ? (
                    <span>Bên nhau {daysTogether} ngày rồi nè ✨</span>
                  ) : (
                    <span>Đặt ngày kỷ niệm của 2 đứa 💌</span>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* BACK SIDE: Secret Love Letter */}
        <div
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
          className="absolute inset-0 rounded-[26px] p-5 bg-[#fff8f5]/95 backdrop-blur-xl border-2 border-rose-200 shadow-[0_24px_60px_rgba(0,0,0,0.48)] flex flex-col justify-between"
        >
          <div className="flex items-center justify-between border-b border-rose-100 pb-2.5">
            <div className="flex items-center gap-1.5 text-rose-500 font-bold text-sm">
              <Heart className="w-4 h-4 fill-rose-500" />
              <span>Thư nhỏ gửi em bé</span>
            </div>
            <div className="flex items-center gap-1.5">
              {editingLetter ? (
                <button
                  type="button"
                  onClick={handleSaveLetter}
                  className="px-2.5 py-1 rounded-full bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" /> Lưu
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setDraftLetter(letter);
                    setEditingLetter(true);
                  }}
                  className="p-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-500 transition cursor-pointer"
                  title="Sửa lời nhắn"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="my-3 flex-1 overflow-y-auto">
            {editingLetter ? (
              <textarea
                value={draftLetter}
                onChange={(e) => setDraftLetter(e.target.value)}
                rows={8}
                className="w-full h-full p-2.5 rounded-xl border-2 border-rose-200 focus:border-rose-400 outline-none text-sm text-[#4a3235] bg-white resize-none leading-relaxed"
              />
            ) : (
              <p className="text-sm sm:text-[0.94rem] text-[#4a3235] whitespace-pre-line leading-relaxed font-medium text-left">
                {letter}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingLetter(false);
              setFlipped(false);
            }}
            className="w-full py-2.5 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 text-white font-bold text-xs sm:text-sm shadow flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition"
          >
            <RotateCw className="w-4 h-4" />
            <span>Quay lại xem ảnh xinh</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
