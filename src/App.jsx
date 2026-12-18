import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Snowflake } from 'lucide-react';
import AmbientParticles from './components/AmbientParticles';
import ClickSparkles from './components/ClickSparkles';
import PhotoHeroCard from './components/PhotoHeroCard';
import SpinWheelCard from './components/SpinWheelCard';
import ManageListModal from './components/ManageListModal';
import PikachuGameModal from './components/PikachuGameModal';
import DateCouponsModal, { loadCoupons, saveCoupons } from './components/DateCouponsModal';
import IntroEnvelope from './components/IntroEnvelope';
import VinylMusicPlayer from './components/VinylMusicPlayer';
import { THEMES, INITIAL_PHOTOS } from './config/themes';

const THEME_KEY = 'nquynh_active_theme';

const DEFAULT_DATA = {
  food: [
    'Phở', 'Bún bò Huế', 'Cơm tấm', 'Bún đậu mắm tôm', 'Mì cay',
    'Lẩu thái', 'Lẩu', 'Pizza', 'Gà rán', 'Sushi',
    'Bánh tráng trộn', 'Xiên bẩn', 'Ốc',
  ],
  drink: ['Trà sữa', 'Cà phê', 'Trà'],
  place: ['Kalita', 'Đi dạo công viên', 'Đi xem phim', 'Đi nhà sách'],
};

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [themeId, setThemeId] = useState(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return THEMES[saved] ? saved : 'noel';
  });
  const theme = THEMES[themeId];

  const [photos, setPhotos] = useState(INITIAL_PHOTOS);
  const [photoIdx, setPhotoIdx] = useState(0);

  const [mode, setMode] = useState('food');
  const [data, setData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('nquynh_random_data')) || DEFAULT_DATA;
    } catch {
      return DEFAULT_DATA;
    }
  });

  const [manageOpen, setManageOpen] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const [couponsOpen, setCouponsOpen] = useState(false);
  const [coupons, setCoupons] = useState(() => loadCoupons());
  const [particlesEnabled, setParticlesEnabled] = useState(true);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(''), 2300);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const handleOpenGift = () => {
    setShowIntro(false);
    setMusicPlaying(true);
    showToast('🎁 Chào mừng em bé N.Quỳnh nha 💖');
  };

  const handleSelectTheme = (id) => {
    setThemeId(id);
    localStorage.setItem(THEME_KEY, id);
    showToast(`${THEMES[id].icon} Đã chuyển sang giao diện ${THEMES[id].name}`);
  };

  const handleAddPhoto = (newPhoto) => {
    setPhotos((prev) => {
      const next = [...prev, newPhoto];
      setPhotoIdx(next.length - 1);
      return next;
    });
    showToast('📸 Đã thêm ảnh mới vào Album kỷ niệm!');
  };

  const handleAddItem = (val) => {
    const next = { ...data, [mode]: [...data[mode], val] };
    setData(next);
    localStorage.setItem('nquynh_random_data', JSON.stringify(next));
  };

  const handleRemoveItem = (idx) => {
    const nextList = data[mode].filter((_, i) => i !== idx);
    const next = { ...data, [mode]: nextList };
    setData(next);
    localStorage.setItem('nquynh_random_data', JSON.stringify(next));
  };

  const handleChangeCoupons = (nextList) => {
    setCoupons(nextList);
    saveCoupons(nextList);
  };

  const unusedCouponsCount = coupons.filter((c) => !c.used).length;

  const activePhotoSrc = photos[photoIdx]?.src || INITIAL_PHOTOS[0].src;

  return (
    <div className="relative min-h-dvh w-full flex items-center justify-center p-4 sm:p-6 pb-20 sm:pb-6 overflow-x-hidden">
      {/* Intro Envelope Screen */}
      <AnimatePresence>
        {showIntro && <IntroEnvelope onOpen={handleOpenGift} />}
      </AnimatePresence>

      {/* Blurred cozy bokeh background (isolated on GPU layer to prevent flicker) */}
      <div
        className="fixed inset-0 bg-cover bg-center z-0 pointer-events-none"
        style={{
          backgroundImage: `url('${activePhotoSrc}')`,
          filter: theme.bgFilter,
          transform: 'translate3d(0, 0, 0) scale(1.1)',
          backfaceVisibility: 'hidden',
          willChange: 'transform',
        }}
      />
      <div
        className="fixed inset-0 z-[1] transition-colors duration-500 pointer-events-none"
        style={{
          backgroundColor: theme.overlayTint,
          transform: 'translate3d(0, 0, 0)',
        }}
      />

      {/* Interactive Theme Particles & Click Heart Bursts */}
      <AmbientParticles enabled={particlesEnabled} theme={theme} />
      <ClickSparkles enabled={particlesEnabled && !showIntro} />

      {/* Top-right floating toolbar (Theme Switcher + Effects + Sound) */}
      <div className="fixed top-3.5 right-3.5 z-30 flex items-center gap-1.5 sm:gap-2 flex-wrap justify-end">
        {/* Theme Pill Switcher */}
        <div className="flex items-center gap-1 p-1 rounded-full bg-black/40 backdrop-blur-md border border-white/25 shadow-lg">
          {Object.values(THEMES).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => handleSelectTheme(t.id)}
              title={t.name}
              className={`px-2 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                themeId === t.id
                  ? 'bg-white text-gray-900 shadow'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <span>{t.icon}</span>
              <span className="hidden md:inline ml-1">{t.name}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setParticlesEnabled((p) => !p)}
          className={`p-2 rounded-full backdrop-blur-md border text-xs font-bold flex items-center transition cursor-pointer shadow-lg ${
            particlesEnabled
              ? 'bg-white/25 border-white/40 text-white'
              : 'bg-black/35 border-white/20 text-gray-300'
          }`}
          title="Bật/tắt hiệu ứng rơi & click"
        >
          <Snowflake className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setSoundEnabled((s) => !s)}
          className="p-2 rounded-full bg-black/35 hover:bg-black/50 backdrop-blur-md border border-white/25 text-amber-50 transition cursor-pointer shadow-lg"
          title="Bật/tắt âm thanh hiệu ứng"
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>

      {/* Main Split Layout: Polaroid Album + Spin Wheel Card */}
      <main className="relative z-10 w-full max-w-[880px] flex flex-col md:flex-row items-center justify-center gap-6 md:gap-8 pt-12 md:pt-0">
        <PhotoHeroCard
          photos={photos}
          activeIndex={photoIdx}
          onChangeIndex={setPhotoIdx}
          onAddPhoto={handleAddPhoto}
          theme={theme}
        />

        <SpinWheelCard
          mode={mode}
          setMode={setMode}
          list={data[mode]}
          onOpenManage={() => setManageOpen(true)}
          onOpenGame={() => setGameOpen(true)}
          onOpenCoupons={() => setCouponsOpen(true)}
          unusedCouponsCount={unusedCouponsCount}
          onToast={showToast}
          soundEnabled={soundEnabled}
          theme={theme}
        />
      </main>

      {/* Floating Vinyl Music Player (YouTube Playlist + Offline Music Box) */}
      {!showIntro && (
        <VinylMusicPlayer
          playing={musicPlaying}
          onToggle={() => setMusicPlaying((p) => !p)}
          onSetPlaying={setMusicPlaying}
          coverSrc={activePhotoSrc}
          onToast={showToast}
        />
      )}

      {/* Modals */}
      <ManageListModal
        open={manageOpen}
        mode={mode}
        items={data[mode]}
        onAdd={handleAddItem}
        onRemove={handleRemoveItem}
        onClose={() => setManageOpen(false)}
      />

      <PikachuGameModal
        open={gameOpen}
        onClose={() => setGameOpen(false)}
        onToast={showToast}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((s) => !s)}
      />

      <DateCouponsModal
        open={couponsOpen}
        coupons={coupons}
        onChangeCoupons={handleChangeCoupons}
        onClose={() => setCouponsOpen(false)}
        onToast={showToast}
        soundEnabled={soundEnabled}
      />

      {/* Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[250] bg-black/85 text-white px-5 py-2.5 rounded-full text-sm font-bold shadow-xl whitespace-nowrap pointer-events-none"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
