import React, { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  ListMusic,
  Shuffle,
  Repeat,
  Repeat1,
  Volume2,
  X,
  Music2,
  FolderOpen,
  Search,
  Trash2,
} from 'lucide-react';
import { startMusicBox, stopMusicBox } from '../utils/sound';
import publicMusicTracks from 'virtual:music-playlist';

const FALLBACK_TRACK = {
  id: 'musicbox',
  title: 'Hộp nhạc tình yêu',
  artist: 'Nhạc nền lãng mạn (Offline)',
  type: 'musicbox',
};

const INITIAL_LIST =
  publicMusicTracks.length > 0
    ? [...publicMusicTracks, FALLBACK_TRACK]
    : [FALLBACK_TRACK];

function formatTime(sec) {
  if (!sec || Number.isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export default function VinylMusicPlayer({ playing, onToggle, onSetPlaying, coverSrc, onToast }) {
  const [playlist, setPlaylist] = useState(INITIAL_LIST);
  const [trackIdx, setTrackIdx] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeatOne, setRepeatOne] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [volume, setVolume] = useState(75);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const fileInputRef = useRef(null);
  const audioRef = useRef(null);
  const playlistRef = useRef(playlist);
  const shuffleRef = useRef(shuffle);
  const repeatOneRef = useRef(repeatOne);
  const trackIdxRef = useRef(trackIdx);

  playlistRef.current = playlist;
  shuffleRef.current = shuffle;
  repeatOneRef.current = repeatOne;
  trackIdxRef.current = trackIdx;

  const currentTrack = playlist[trackIdx] || playlist[0];

  const handleNext = useCallback(() => {
    const len = playlistRef.current.length;
    if (len <= 1) return;
    if (shuffleRef.current) {
      let next = Math.floor(Math.random() * len);
      if (next === trackIdxRef.current) next = (next + 1) % len;
      setTrackIdx(next);
    } else {
      setTrackIdx((i) => (i + 1) % len);
    }
  }, []);

  const handlePrev = useCallback(() => {
    const len = playlistRef.current.length;
    if (len <= 1) return;
    setTrackIdx((i) => (i - 1 + len) % len);
  }, []);

  // Setup HTML5 Audio element
  useEffect(() => {
    const audio = new Audio();
    audio.volume = 0.75;
    const onEnded = () => {
      if (repeatOneRef.current) {
        audio.currentTime = 0;
        setCurrentTime(0);
        audio.play().catch(() => {});
      } else {
        handleNext();
      }
    };
    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoadedMetadata = () => setDuration(audio.duration || 0);

    audio.addEventListener('ended', onEnded);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      stopMusicBox();
    };
  }, [handleNext]);

  // Master playback sync
  useEffect(() => {
    const audio = audioRef.current;
    if (!currentTrack) return;

    if (!playing) {
      stopMusicBox();
      if (audio) audio.pause();
      return;
    }

    if (currentTrack.type === 'musicbox') {
      if (audio) audio.pause();
      setCurrentTime(0);
      setDuration(0);
      startMusicBox();
    } else if (currentTrack.type === 'audio' && audio) {
      stopMusicBox();
      audio.volume = volume / 100;
      const targetUrl = new URL(currentTrack.src, window.location.href).href;
      if (audio.src !== targetUrl) {
        audio.src = currentTrack.src;
        setCurrentTime(0);
        setDuration(0);
      }
      audio.play().catch(() => {
        if (onToast) onToast('⚠️ Bấm nút ▶ để phát nhạc nhé!');
      });
    }
  }, [playing, currentTrack, volume, onToast]);

  const handleVolumeChange = (val) => {
    const num = Number(val);
    setVolume(num);
    if (audioRef.current) audioRef.current.volume = num / 100;
  };

  const handleSeek = (val) => {
    const num = Number(val);
    if (audioRef.current && duration > 0) {
      audioRef.current.currentTime = num;
      setCurrentTime(num);
    }
  };

  const handleLocalFiles = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const addedTracks = files.map((file) => ({
      id: `local-${Date.now()}-${Math.random()}`,
      title: file.name.replace(/\.[^/.]+$/, ''),
      artist: 'MP3 vừa chọn',
      type: 'audio',
      src: URL.createObjectURL(file),
      custom: true,
    }));

    setPlaylist((prev) => [...addedTracks, ...prev]);
    setTrackIdx(0);
    if (!playing && onSetPlaying) onSetPlaying(true);
    if (onToast) onToast(`🎵 Đã thêm ${addedTracks.length} bài MP3!`);
    e.target.value = '';
  };

  const handleDeleteTrack = (idx, e) => {
    e.stopPropagation();
    if (playlist.length <= 1) return;
    setPlaylist((prev) => prev.filter((_, i) => i !== idx));
    if (trackIdx >= playlist.length - 1) setTrackIdx(0);
  };

  const filteredTracks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return playlist
      .map((track, idx) => ({ track, idx }))
      .filter(
        ({ track }) =>
          !q ||
          track.title.toLowerCase().includes(q) ||
          track.artist.toLowerCase().includes(q)
      );
  }, [playlist, searchQuery]);

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        multiple
        onChange={handleLocalFiles}
        className="hidden"
      />

      {/* Expandable Playlist Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="fixed bottom-20 left-4 z-50 w-[min(360px,92vw)] rounded-2xl bg-[#1a1216]/94 backdrop-blur-xl border border-white/25 shadow-[0_20px_50px_rgba(0,0,0,0.6)] p-4 text-white"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5 text-sm font-bold text-amber-200">
                <ListMusic className="w-4 h-4 text-rose-400" />
                <span>Playlist Nhạc ({playlist.length} bài)</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1 rounded-full hover:bg-white/15 text-white/70 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Progress bar for MP3 */}
            {currentTrack?.type === 'audio' && (
              <div className="mb-2.5 bg-white/10 px-3 py-2 rounded-xl">
                <div className="text-xs font-bold text-rose-200 truncate mb-1">
                  🎵 {currentTrack.title}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-white/70 w-8">{formatTime(currentTime)}</span>
                  <input
                    type="range"
                    min="0"
                    max={duration || 100}
                    value={currentTime}
                    onChange={(e) => handleSeek(e.target.value)}
                    className="w-full accent-rose-400 cursor-pointer h-1.5"
                  />
                  <span className="text-[10px] text-white/70 w-8 text-right">
                    {formatTime(duration)}
                  </span>
                </div>
              </div>
            )}

            {/* Volume + Shuffle + Add MP3 */}
            <div className="flex items-center gap-2 mb-2.5">
              <div className="flex-1 flex items-center gap-1.5 bg-white/10 px-2.5 py-1.5 rounded-xl">
                <Volume2 className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={volume}
                  onChange={(e) => handleVolumeChange(e.target.value)}
                  className="w-full accent-rose-400 cursor-pointer h-1.5"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setRepeatOne((r) => {
                    const next = !r;
                    if (onToast) onToast(next ? '🔂 Đã bật phát lặp lại 1 bài' : '🔁 Phát lặp cả danh sách');
                    return next;
                  });
                }}
                className={`p-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                  repeatOne
                    ? 'bg-rose-500 border-rose-300 text-white'
                    : 'bg-white/10 border-white/15 text-white/75 hover:text-white'
                }`}
                title={repeatOne ? 'Đang lặp lại 1 bài' : 'Lặp lại 1 bài'}
              >
                {repeatOne ? <Repeat1 className="w-4 h-4" /> : <Repeat className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShuffle((s) => {
                    const next = !s;
                    if (onToast) onToast(next ? '🔀 Đã bật phát ngẫu nhiên' : '🔁 Phát theo thứ tự');
                    return next;
                  });
                }}
                className={`p-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                  shuffle
                    ? 'bg-rose-500 border-rose-300 text-white'
                    : 'bg-white/10 border-white/15 text-white/75 hover:text-white'
                }`}
                title="Phát ngẫu nhiên (Shuffle)"
              >
                <Shuffle className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2 rounded-xl bg-emerald-500/90 hover:bg-emerald-500 text-white transition cursor-pointer"
                title="Chọn thêm file MP3 từ máy"
              >
                <FolderOpen className="w-4 h-4" />
              </button>
            </div>

            {/* Search bar */}
            <div className="relative mb-2.5">
              <Search className="w-3.5 h-3.5 text-white/50 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm nhanh bài hát..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white/10 border border-white/15 focus:border-rose-400 text-xs text-white placeholder-white/45 outline-none"
              />
            </div>

            {/* Track list */}
            <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
              {filteredTracks.length === 0 ? (
                <p className="text-xs text-white/50 text-center py-4">Không tìm thấy bài nào...</p>
              ) : (
                filteredTracks.map(({ track, idx }) => {
                  const isActive = idx === trackIdx;
                  return (
                    <div
                      key={`${track.id}-${idx}`}
                      onClick={() => {
                        setTrackIdx(idx);
                        if (!playing && onSetPlaying) onSetPlaying(true);
                      }}
                      className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl cursor-pointer transition ${
                        isActive
                          ? 'bg-rose-500/35 border border-rose-400/60'
                          : 'bg-white/5 hover:bg-white/12 border border-transparent'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold truncate flex items-center gap-1.5">
                          {isActive && playing && (
                            <span className="inline-block w-2 h-2 rounded-full bg-rose-400 animate-ping shrink-0" />
                          )}
                          <span className="truncate">{track.title}</span>
                        </div>
                        <div className="text-[10px] text-white/60 truncate">{track.artist}</div>
                      </div>

                      {track.custom && (
                        <button
                          type="button"
                          onClick={(e) => handleDeleteTrack(idx, e)}
                          className="p-1 rounded-full hover:bg-rose-500/30 text-white/60 hover:text-rose-200 transition cursor-pointer shrink-0"
                          title="Xóa bài này"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Floating Vinyl Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="fixed bottom-4 left-4 z-40 flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-full bg-black/60 hover:bg-black/70 backdrop-blur-xl border border-white/25 shadow-[0_12px_32px_rgba(0,0,0,0.5)] transition max-w-[92vw]"
      >
        <button
          type="button"
          onClick={onToggle}
          className="relative w-10 h-10 rounded-full bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-950 border-2 border-white/30 flex items-center justify-center shrink-0 cursor-pointer overflow-hidden shadow-inner"
          title={playing ? 'Tạm dừng nhạc' : 'Phát nhạc'}
        >
          <motion.div
            animate={{ rotate: playing ? 360 : 0 }}
            transition={
              playing
                ? { repeat: Infinity, duration: 5, ease: 'linear' }
                : { duration: 0.4 }
            }
            className="w-full h-full flex items-center justify-center relative"
          >
            <div className="absolute inset-1 rounded-full border border-white/10" />
            <img
              src={coverSrc}
              alt="cover"
              className="w-5 h-5 rounded-full object-cover border border-amber-200/70"
            />
            <div className="absolute w-1.5 h-1.5 rounded-full bg-neutral-900 border border-white/40" />
          </motion.div>
        </button>

        <button
          type="button"
          onClick={() => setDrawerOpen((o) => !o)}
          className="hidden sm:flex flex-col text-left leading-tight max-w-[155px] cursor-pointer"
          title="Bấm để mở Playlist nhạc"
        >
          <span className="text-[11px] font-bold text-amber-100 truncate flex items-center gap-1">
            <Music2 className="w-3 h-3 text-rose-300 shrink-0" />
            <span className="truncate">{currentTrack?.title}</span>
          </span>
          <span className="text-[10px] text-white/70 truncate">
            {currentTrack?.artist}
          </span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrev}
            className="p-1.5 rounded-full hover:bg-white/15 text-white/85 hover:text-white transition cursor-pointer"
            title="Bài trước"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggle}
            className={`w-7 h-7 rounded-full flex items-center justify-center text-white transition cursor-pointer active:scale-90 ${
              playing
                ? 'bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.7)]'
                : 'bg-white/20 hover:bg-white/30'
            }`}
            title={playing ? 'Tạm dừng' : 'Phát nhạc'}
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="p-1.5 rounded-full hover:bg-white/15 text-white/85 hover:text-white transition cursor-pointer"
            title="Bài tiếp theo"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            className={`p-1.5 rounded-full transition cursor-pointer ${
              drawerOpen
                ? 'bg-amber-400/25 text-amber-200'
                : 'hover:bg-white/15 text-white/85 hover:text-white'
            }`}
            title="Mở Playlist nhạc"
          >
            <ListMusic className="w-3.5 h-3.5" />
          </button>
        </div>
      </motion.div>
    </>
  );
}
