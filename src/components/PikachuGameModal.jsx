import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { playSound } from '../utils/sound';

const SAVE_KEY = 'nquynh_pikachu_save_v3';
const HIGHSCORE_KEY = 'nquynh_pikachu_highscore';

// 30 Pokémon chuẩn game Pikachu cổ điển 2003 (PokeAPI pixel sprites)
const POKEMON_IDS = [
  '25', '1', '4', '7', '39', '133', '54', '143', '175', '52',
  '151', '172', '94', '129', '132', '79', '152', '155', '158', '183',
  '35', '37', '58', '104', '131', '147', '149', '196', '197', '255',
];

const FALLBACK_EMOJIS = [
  '⚡', '🌱', '🔥', '💧', '🎤', '🦊', '🦆', '😴', '🥚', '🐱',
  '🌸', '💛', '👻', '🐟', '🟣', '🩷', '🍃', '🦔', '🐊', '🔵',
  '🌙', '🧡', '🐶', '🦴', '🦕', '🐉', '🐲', '🔮', '🖤', '🐥',
];

function getPokemonSpriteUrl(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
}

function getFallbackEmoji(id) {
  const idx = POKEMON_IDS.indexOf(String(id));
  return idx >= 0 ? FALLBACK_EMOJIS[idx] : '⚡';
}

const GRAVITY_MODES = [
  'none', 'down', 'up', 'left', 'right',
  'split-v', 'split-h', 'center-v', 'center-h', 'center-both',
];

const GRAVITY_LABELS = {
  none: 'Chế độ: Cổ điển (Đứng yên)',
  down: 'Chế độ: Trượt xuống ⬇️',
  up: 'Chế độ: Trượt lên ⬆️',
  left: 'Chế độ: Trượt trái ⬅️',
  right: 'Chế độ: Trượt phải ➡️',
  'split-v': 'Chế độ: Tách đôi dọc ⬆️⬇️',
  'split-h': 'Chế độ: Tách đôi ngang ⬅️➡️',
  'center-v': 'Chế độ: Hút vào giữa dọc ⬇️⬆️',
  'center-h': 'Chế độ: Hút vào giữa ngang ➡️⬅️',
  'center-both': 'Chế độ: Hút vào tâm 🎯',
};

function cloneBoard(b) {
  return b.map((row) => [...row]);
}

function findPathOnBoard(board, ROWS, COLS, r1, c1, r2, c2) {
  function isClear(rA, cA, rB, cB) {
    if (rA === rB) {
      const minC = Math.min(cA, cB);
      const maxC = Math.max(cA, cB);
      for (let c = minC + 1; c < maxC; c++) {
        if (board[rA][c] !== 0) return false;
      }
      return true;
    }
    if (cA === cB) {
      const minR = Math.min(rA, rB);
      const maxR = Math.max(rA, rB);
      for (let r = minR + 1; r < maxR; r++) {
        if (board[r][cA] !== 0) return false;
      }
      return true;
    }
    return false;
  }

  if (isClear(r1, c1, r2, c2) && (r1 === r2 || c1 === c2)) {
    return [{ r: r1, c: c1 }, { r: r2, c: c2 }];
  }

  if (board[r1][c2] === 0 && isClear(r1, c1, r1, c2) && isClear(r1, c2, r2, c2)) {
    return [{ r: r1, c: c1 }, { r: r1, c: c2 }, { r: r2, c: c2 }];
  }
  if (board[r2][c1] === 0 && isClear(r1, c1, r2, c1) && isClear(r2, c1, r2, c2)) {
    return [{ r: r1, c: c1 }, { r: r2, c: c1 }, { r: r2, c: c2 }];
  }

  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const d of dirs) {
    let currR = r1 + d[0];
    let currC = c1 + d[1];
    while (
      currR >= 0 && currR <= ROWS + 1 &&
      currC >= 0 && currC <= COLS + 1 &&
      board[currR][currC] === 0
    ) {
      if (board[currR][c2] === 0 && isClear(currR, currC, currR, c2) && isClear(currR, c2, r2, c2)) {
        return [{ r: r1, c: c1 }, { r: currR, c: currC }, { r: currR, c: c2 }, { r: r2, c: c2 }];
      }
      if (board[r2][currC] === 0 && isClear(currR, currC, r2, currC) && isClear(r2, currC, r2, c2)) {
        return [{ r: r1, c: c1 }, { r: currR, c: currC }, { r: r2, c: currC }, { r: r2, c: c2 }];
      }
      currR += d[0];
      currC += d[1];
    }
  }
  return null;
}

function findAnyValidPairOnBoard(board, ROWS, COLS) {
  const iconsMap = {};
  for (let r = 1; r <= ROWS; r++) {
    for (let c = 1; c <= COLS; c++) {
      if (board[r][c] !== 0) {
        const icon = board[r][c];
        if (!iconsMap[icon]) iconsMap[icon] = [];
        iconsMap[icon].push({ r, c });
      }
    }
  }
  for (const icon in iconsMap) {
    const arr = iconsMap[icon];
    for (let i = 0; i < arr.length; i++) {
      for (let j = i + 1; j < arr.length; j++) {
        if (findPathOnBoard(board, ROWS, COLS, arr[i].r, arr[i].c, arr[j].r, arr[j].c)) {
          return [arr[i], arr[j]];
        }
      }
    }
  }
  return null;
}

function applyGravityOnBoard(board, ROWS, COLS, mode) {
  if (mode === 'none') return board;
  const next = cloneBoard(board);
  const midR = Math.floor(ROWS / 2);
  const midC = Math.floor(COLS / 2);

  const run = (m) => {
    if (m === 'down') {
      for (let c = 1; c <= COLS; c++) {
        const vals = [];
        for (let r = 1; r <= ROWS; r++) if (next[r][c] !== 0) vals.push(next[r][c]);
        for (let r = ROWS; r >= 1; r--) next[r][c] = vals.length ? vals.pop() : 0;
      }
    } else if (m === 'up') {
      for (let c = 1; c <= COLS; c++) {
        const vals = [];
        for (let r = 1; r <= ROWS; r++) if (next[r][c] !== 0) vals.push(next[r][c]);
        for (let r = 1; r <= ROWS; r++) next[r][c] = vals.length ? vals.shift() : 0;
      }
    } else if (m === 'left') {
      for (let r = 1; r <= ROWS; r++) {
        const vals = [];
        for (let c = 1; c <= COLS; c++) if (next[r][c] !== 0) vals.push(next[r][c]);
        for (let c = 1; c <= COLS; c++) next[r][c] = vals.length ? vals.shift() : 0;
      }
    } else if (m === 'right') {
      for (let r = 1; r <= ROWS; r++) {
        const vals = [];
        for (let c = 1; c <= COLS; c++) if (next[r][c] !== 0) vals.push(next[r][c]);
        for (let c = COLS; c >= 1; c--) next[r][c] = vals.length ? vals.pop() : 0;
      }
    } else if (m === 'split-v') {
      for (let c = 1; c <= COLS; c++) {
        const topVals = [], botVals = [];
        for (let r = 1; r <= midR; r++) if (next[r][c] !== 0) topVals.push(next[r][c]);
        for (let r = midR + 1; r <= ROWS; r++) if (next[r][c] !== 0) botVals.push(next[r][c]);
        for (let r = 1; r <= midR; r++) next[r][c] = topVals.length ? topVals.shift() : 0;
        for (let r = ROWS; r >= midR + 1; r--) next[r][c] = botVals.length ? botVals.pop() : 0;
      }
    } else if (m === 'split-h') {
      for (let r = 1; r <= ROWS; r++) {
        const leftVals = [], rightVals = [];
        for (let c = 1; c <= midC; c++) if (next[r][c] !== 0) leftVals.push(next[r][c]);
        for (let c = midC + 1; c <= COLS; c++) if (next[r][c] !== 0) rightVals.push(next[r][c]);
        for (let c = 1; c <= midC; c++) next[r][c] = leftVals.length ? leftVals.shift() : 0;
        for (let c = COLS; c >= midC + 1; c--) next[r][c] = rightVals.length ? rightVals.pop() : 0;
      }
    } else if (m === 'center-v') {
      for (let c = 1; c <= COLS; c++) {
        const topVals = [], botVals = [];
        for (let r = 1; r <= midR; r++) if (next[r][c] !== 0) topVals.push(next[r][c]);
        for (let r = midR + 1; r <= ROWS; r++) if (next[r][c] !== 0) botVals.push(next[r][c]);
        for (let r = midR; r >= 1; r--) next[r][c] = topVals.length ? topVals.pop() : 0;
        for (let r = midR + 1; r <= ROWS; r++) next[r][c] = botVals.length ? botVals.shift() : 0;
      }
    } else if (m === 'center-h') {
      for (let r = 1; r <= ROWS; r++) {
        const leftVals = [], rightVals = [];
        for (let c = 1; c <= midC; c++) if (next[r][c] !== 0) leftVals.push(next[r][c]);
        for (let c = midC + 1; c <= COLS; c++) if (next[r][c] !== 0) rightVals.push(next[r][c]);
        for (let c = midC; c >= 1; c--) next[r][c] = leftVals.length ? leftVals.pop() : 0;
        for (let c = midC + 1; c <= COLS; c++) next[r][c] = rightVals.length ? rightVals.shift() : 0;
      }
    } else if (m === 'center-both') {
      run('center-v');
      run('center-h');
    }
  };

  run(mode);
  return next;
}

function shuffleActiveBoard(board, ROWS, COLS) {
  const next = cloneBoard(board);
  const active = [];
  for (let r = 1; r <= ROWS; r++) {
    for (let c = 1; c <= COLS; c++) {
      if (next[r][c] !== 0) active.push(next[r][c]);
    }
  }
  active.sort(() => Math.random() - 0.5);
  for (let r = 1; r <= ROWS; r++) {
    for (let c = 1; c <= COLS; c++) {
      if (next[r][c] !== 0) next[r][c] = active.pop();
    }
  }
  return next;
}

function createLevelConfig(levelIndex) {
  const isWide = window.innerWidth >= 768;
  let ROWS, COLS, totalTime;
  if (isWide) {
    if (levelIndex === 0) { ROWS = 4; COLS = 6; totalTime = 60; }
    else if (levelIndex === 1) { ROWS = 6; COLS = 8; totalTime = 110; }
    else if (levelIndex === 2) { ROWS = 6; COLS = 10; totalTime = 140; }
    else if (levelIndex === 3) { ROWS = 8; COLS = 10; totalTime = 170; }
    else { ROWS = 8; COLS = 12; totalTime = Math.max(90, 200 - (levelIndex - 4) * 10); }
  } else {
    if (levelIndex === 0) { ROWS = 4; COLS = 4; totalTime = 45; }
    else if (levelIndex === 1) { ROWS = 6; COLS = 4; totalTime = 65; }
    else if (levelIndex === 2) { ROWS = 6; COLS = 6; totalTime = 85; }
    else if (levelIndex === 3) { ROWS = 8; COLS = 6; totalTime = 105; }
    else { ROWS = 10; COLS = 6; totalTime = Math.max(45, 115 - (levelIndex - 4) * 5); }
  }

  const pairsLeft = (ROWS * COLS) / 2;
  const deck = [];
  for (let i = 0; i < pairsLeft; i++) {
    const pid = POKEMON_IDS[i % POKEMON_IDS.length];
    deck.push(pid, pid);
  }
  deck.sort(() => Math.random() - 0.5);

  let board = [];
  for (let r = 0; r <= ROWS + 1; r++) {
    board[r] = [];
    for (let c = 0; c <= COLS + 1; c++) {
      const isBoundary = r === 0 || r === ROWS + 1 || c === 0 || c === COLS + 1;
      board[r][c] = isBoundary ? 0 : deck.pop();
    }
  }

  let guard = 0;
  while (!findAnyValidPairOnBoard(board, ROWS, COLS) && guard < 15) {
    board = shuffleActiveBoard(board, ROWS, COLS);
    guard++;
  }

  return {
    ROWS,
    COLS,
    totalTime,
    pairsLeft,
    board,
    gravityMode: GRAVITY_MODES[levelIndex % GRAVITY_MODES.length],
  };
}

export default function PikachuGameModal({ open, onClose, onToast, soundEnabled, onToggleSound }) {
  const [levelIndex, setLevelIndex] = useState(0);
  const [dims, setDims] = useState({ ROWS: 4, COLS: 6 });
  const [board, setBoard] = useState([]);
  const [pairsLeft, setPairsLeft] = useState(0);
  const [selected, setSelected] = useState(null);
  const [hintPair, setHintPair] = useState([]);

  const [totalTime, setTotalTime] = useState(60);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isPaused, setIsPaused] = useState(false);
  const [isZenMode, setIsZenMode] = useState(false);
  const [isRescuing, setIsRescuing] = useState(false);

  const [lives, setLives] = useState(5);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(
    () => parseInt(localStorage.getItem(HIGHSCORE_KEY) || '0', 10)
  );
  const [combo, setCombo] = useState(1);
  const [hintsLeft, setHintsLeft] = useState(3);
  const [shufflesLeft, setShufflesLeft] = useState(2);
  const [rescueLeft, setRescueLeft] = useState(1);
  const [gravityMode, setGravityMode] = useState('none');

  const [showResumePrompt, setShowResumePrompt] = useState(false);
  const [savedSummary, setSavedSummary] = useState('');
  const [floatingScores, setFloatingScores] = useState([]);
  const [tileBursts, setTileBursts] = useState([]);
  const [shakeCell, setShakeCell] = useState(null);
  const [brokenSprites, setBrokenSprites] = useState({});

  const lastMatchTimeRef = useRef(0);
  const wrapperRef = useRef(null);
  const canvasRef = useRef(null);
  const cellRefs = useRef({});

  // Sync high score
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem(HIGHSCORE_KEY, String(score));
    }
  }, [score, highScore]);

  const saveProgress = useCallback(
    (overrides = {}) => {
      const payload = {
        currentLevelIndex: overrides.levelIndex ?? levelIndex,
        ROWS: overrides.ROWS ?? dims.ROWS,
        COLS: overrides.COLS ?? dims.COLS,
        board: overrides.board ?? board,
        pairsLeft: overrides.pairsLeft ?? pairsLeft,
        totalTime: overrides.totalTime ?? totalTime,
        timeLeft: overrides.timeLeft ?? timeLeft,
        isZenMode: overrides.isZenMode ?? isZenMode,
        lives: overrides.lives ?? lives,
        score: overrides.score ?? score,
        combo: overrides.combo ?? combo,
        hintsLeft: overrides.hintsLeft ?? hintsLeft,
        shufflesLeft: overrides.shufflesLeft ?? shufflesLeft,
        rescueLeft: overrides.rescueLeft ?? rescueLeft,
        gravityMode: overrides.gravityMode ?? gravityMode,
      };
      if (payload.pairsLeft > 0 && payload.lives > 0 && payload.board.length > 0) {
        localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      }
    },
    [
      levelIndex, dims, board, pairsLeft, totalTime, timeLeft,
      isZenMode, lives, score, combo, hintsLeft, shufflesLeft, rescueLeft, gravityMode,
    ]
  );

  const initLevel = useCallback((lvl, nextLives, nextScore, nextZen) => {
    const cfg = createLevelConfig(lvl);
    setLevelIndex(lvl);
    setDims({ ROWS: cfg.ROWS, COLS: cfg.COLS });
    setBoard(cfg.board);
    setPairsLeft(cfg.pairsLeft);
    setTotalTime(cfg.totalTime);
    setTimeLeft(cfg.totalTime);
    setGravityMode(cfg.gravityMode);
    setHintsLeft(3);
    setShufflesLeft(2);
    setRescueLeft(1);
    setSelected(null);
    setHintPair([]);
    setIsPaused(false);
    setIsRescuing(false);
    setShowResumePrompt(false);

    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        currentLevelIndex: lvl,
        ROWS: cfg.ROWS,
        COLS: cfg.COLS,
        board: cfg.board,
        pairsLeft: cfg.pairsLeft,
        totalTime: cfg.totalTime,
        timeLeft: cfg.totalTime,
        isZenMode: nextZen,
        lives: nextLives,
        score: nextScore,
        combo: 1,
        hintsLeft: 3,
        shufflesLeft: 2,
        rescueLeft: 1,
        gravityMode: cfg.gravityMode,
      })
    );
  }, []);

  const startNewGame = useCallback(() => {
    localStorage.removeItem(SAVE_KEY);
    setLives(5);
    setScore(0);
    setCombo(1);
    lastMatchTimeRef.current = 0;
    initLevel(0, 5, 0, isZenMode);
  }, [initLevel, isZenMode]);

  const resumeSavedGame = () => {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (!saved) {
      startNewGame();
      return;
    }
    setLevelIndex(saved.currentLevelIndex);
    setDims({ ROWS: saved.ROWS, COLS: saved.COLS });
    setBoard(saved.board);
    setPairsLeft(saved.pairsLeft);
    setTotalTime(saved.totalTime);
    setTimeLeft(saved.timeLeft);
    setIsZenMode(!!saved.isZenMode);
    setLives(saved.lives);
    setScore(saved.score);
    setCombo(saved.combo || 1);
    setHintsLeft(saved.hintsLeft);
    setShufflesLeft(saved.shufflesLeft);
    setRescueLeft(saved.rescueLeft ?? 1);
    setGravityMode(saved.gravityMode);
    setSelected(null);
    setHintPair([]);
    setIsPaused(false);
    setIsRescuing(false);
    setShowResumePrompt(false);
    onToast('💾 Đã khôi phục ván chơi cũ!');
  };

  // Preload Pokémon sprites + check saved game on modal open
  useEffect(() => {
    if (!open) return;
    POKEMON_IDS.forEach((id) => {
      const img = new Image();
      img.src = getPokemonSpriteUrl(id);
    });
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (saved && saved.pairsLeft > 0 && saved.lives > 0 && Array.isArray(saved.board) && saved.board.length > 0) {
      setSavedSummary(`Vòng ${saved.currentLevelIndex + 1} • ${saved.score} điểm • ❤️ ${saved.lives} mạng`);
      setShowResumePrompt(true);
      setIsPaused(true);
    } else {
      startNewGame();
    }
  }, [open, startNewGame]);

  // Timer loop
  useEffect(() => {
    if (!open || isPaused || isZenMode || showResumePrompt || pairsLeft <= 0) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 11 && prev > 1) {
          playSound('tick', soundEnabled);
        }
        if (prev <= 1) {
          playSound('error', soundEnabled);
          setLives((currLives) => {
            const nextL = currLives - 1;
            if (nextL <= 0) {
              localStorage.removeItem(SAVE_KEY);
              alert(`💔 Hết mạng rồi! Em bé đạt ${score} điểm ở Vòng ${levelIndex + 1}. Chơi lại nhé!`);
              onClose();
              return 0;
            }
            onToast('💔 Hết giờ! Mất 1 mạng, hồi 60% thời gian!');
            return nextL;
          });
          return Math.max(15, Math.ceil(totalTime * 0.6));
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [open, isPaused, isZenMode, showResumePrompt, pairsLeft, totalTime, soundEnabled, score, levelIndex, onClose, onToast]);

  const drawLightning = (path, comboVal) => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;
    const ctx = canvas.getContext('2d');
    canvas.width = wrapper.scrollWidth;
    canvas.height = wrapper.scrollHeight;
    const wrapRect = wrapper.getBoundingClientRect();

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.beginPath();

    if (comboVal >= 6) {
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#ff4757');
      grad.addColorStop(0.25, '#ffa502');
      grad.addColorStop(0.5, '#2ed573');
      grad.addColorStop(0.75, '#1e90ff');
      grad.addColorStop(1, '#e84393');
      ctx.strokeStyle = grad;
      ctx.shadowColor = '#e84393';
    } else if (comboVal >= 4) {
      ctx.strokeStyle = '#ff6b81';
      ctx.shadowColor = '#ff4757';
    } else if (comboVal >= 2) {
      ctx.strokeStyle = '#ffd32a';
      ctx.shadowColor = '#ffa801';
    } else {
      ctx.strokeStyle = '#00e676';
      ctx.shadowColor = '#00e676';
    }

    ctx.lineWidth = 6;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.shadowBlur = 12;

    path.forEach((pt, idx) => {
      const el = cellRefs.current[`${pt.r}-${pt.c}`];
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = rect.left - wrapRect.left + wrapper.scrollLeft + rect.width / 2;
      const y = rect.top - wrapRect.top + wrapper.scrollTop + rect.height / 2;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    setTimeout(() => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }, 240);
  };

  const spawnFloatingScore = (r, c, points, comboVal) => {
    const wrapper = wrapperRef.current;
    const el = cellRefs.current[`${r}-${c}`];
    if (!wrapper || !el) return;
    const wrapRect = wrapper.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    const id = Date.now() + Math.random();
    const left = rect.left - wrapRect.left + wrapper.scrollLeft + rect.width / 2;
    const top = rect.top - wrapRect.top + wrapper.scrollTop;

    setFloatingScores((prev) => [...prev, { id, left, top, points, comboVal }]);
    setTimeout(() => {
      setFloatingScores((prev) => prev.filter((item) => item.id !== id));
    }, 850);
  };

  const spawnTileBurst = (r, c) => {
    const wrapper = wrapperRef.current;
    const el = cellRefs.current[`${r}-${c}`];
    if (!wrapper || !el) return;
    const wrapRect = wrapper.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    const id = Date.now() + Math.random();
    const left = rect.left - wrapRect.left + wrapper.scrollLeft + rect.width / 2;
    const top = rect.top - wrapRect.top + wrapper.scrollTop + rect.height / 2;
    const sparks = Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI * 2 * i) / 6;
      return { dx: Math.cos(a) * 26, dy: Math.sin(a) * 26 };
    });
    setTileBursts((prev) => [...prev, { id, left, top, sparks }]);
    setTimeout(() => {
      setTileBursts((prev) => prev.filter((b) => b.id !== id));
    }, 450);
  };

  const executeMatch = (r1, c1, r2, c2, path, currentBoard, currentPairs, currentScore, currentLives, onDone) => {
    playSound('match', soundEnabled);
    const now = Date.now();
    const nextCombo = now - lastMatchTimeRef.current <= 3500 ? Math.min(10, combo + 1) : 1;
    lastMatchTimeRef.current = now;
    setCombo(nextCombo);

    const gained = 10 * nextCombo;
    const nextScore = currentScore + gained;
    setScore(nextScore);

    if (!isZenMode) {
      setTimeLeft((t) => Math.min(totalTime, t + 2));
    }

    drawLightning(path, nextCombo);
    spawnFloatingScore(r2, c2, gained, nextCombo);
    spawnTileBurst(r1, c1);
    spawnTileBurst(r2, c2);
    setSelected(null);
    setHintPair([]);

    const nextPairs = currentPairs - 1;
    setPairsLeft(nextPairs);

    setTimeout(() => {
      let updatedBoard = cloneBoard(currentBoard);
      updatedBoard[r1][c1] = 0;
      updatedBoard[r2][c2] = 0;

      if (gravityMode !== 'none') {
        updatedBoard = applyGravityOnBoard(updatedBoard, dims.ROWS, dims.COLS, gravityMode);
      }

      if (nextPairs === 0) {
        setBoard(updatedBoard);
        playSound('levelup', soundEnabled);
        confetti({
          particleCount: 95,
          spread: 80,
          origin: { y: 0.55 },
        });
        const bonus = isZenMode ? 100 : timeLeft * 5;
        const totalScore = nextScore + bonus;
        setScore(totalScore);
        setTimeout(() => {
          alert(`🎉 Đỉnh quá! N.Quỳnh qua Vòng ${levelIndex + 2} nhé! (Thưởng +${bonus} điểm)`);
          initLevel(levelIndex + 1, currentLives, totalScore, isZenMode);
        }, 350);
        return;
      }

      let updatedLives = currentLives;
      if (!findAnyValidPairOnBoard(updatedBoard, dims.ROWS, dims.COLS)) {
        updatedLives -= 1;
        setLives(updatedLives);
        playSound('error', soundEnabled);
        if (updatedLives <= 0) {
          localStorage.removeItem(SAVE_KEY);
          alert(`💔 Hết mạng rồi! Em bé đạt ${nextScore} điểm ở Vòng ${levelIndex + 1}. Chơi lại nhé!`);
          onClose();
          return;
        }
        onToast('💔 Hết đường! Mất 1 mạng để tự đảo bài...');
        let guard = 0;
        while (!findAnyValidPairOnBoard(updatedBoard, dims.ROWS, dims.COLS) && guard < 15) {
          updatedBoard = shuffleActiveBoard(updatedBoard, dims.ROWS, dims.COLS);
          guard++;
        }
      }

      setBoard(updatedBoard);
      saveProgress({
        board: updatedBoard,
        pairsLeft: nextPairs,
        score: nextScore,
        lives: updatedLives,
        combo: nextCombo,
      });

      if (onDone) onDone(updatedBoard, nextPairs, nextScore, updatedLives);
    }, 220);
  };

  const handleCellClick = (r, c) => {
    if (isPaused || isRescuing || showResumePrompt || !board[r] || board[r][c] === 0) return;
    setHintPair([]);

    if (selected && selected.r === r && selected.c === c) {
      setSelected(null);
      return;
    }

    if (!selected) {
      playSound('click', soundEnabled);
      setSelected({ r, c });
      return;
    }

    const { r: r1, c: c1 } = selected;
    if (board[r1][c1] !== board[r][c]) {
      playSound('click', soundEnabled);
      setSelected({ r, c });
      return;
    }

    const path = findPathOnBoard(board, dims.ROWS, dims.COLS, r1, c1, r, c);
    if (path) {
      executeMatch(r1, c1, r, c, path, board, pairsLeft, score, lives);
    } else {
      playSound('error', soundEnabled);
      setShakeCell(`${r}-${c}`);
      setTimeout(() => setShakeCell(null), 320);
      setSelected({ r, c });
    }
  };

  const handleUseHint = () => {
    if (isPaused || isRescuing || showResumePrompt) return;
    if (hintsLeft <= 0) {
      onToast('Hết lượt gợi ý cho vòng này rồi!');
      return;
    }
    const pair = findAnyValidPairOnBoard(board, dims.ROWS, dims.COLS);
    if (pair) {
      const nextH = hintsLeft - 1;
      setHintsLeft(nextH);
      setHintPair(pair);
      playSound('click', soundEnabled);
      saveProgress({ hintsLeft: nextH });
    }
  };

  const handleManualShuffle = () => {
    if (isPaused || isRescuing || showResumePrompt) return;
    if (shufflesLeft <= 0) {
      onToast('Hết lượt đảo bài cho vòng này rồi!');
      return;
    }
    const nextS = shufflesLeft - 1;
    setShufflesLeft(nextS);
    setSelected(null);
    setHintPair([]);
    let shuffled = shuffleActiveBoard(board, dims.ROWS, dims.COLS);
    let guard = 0;
    while (!findAnyValidPairOnBoard(shuffled, dims.ROWS, dims.COLS) && guard < 15) {
      shuffled = shuffleActiveBoard(shuffled, dims.ROWS, dims.COLS);
      guard++;
    }
    setBoard(shuffled);
    onToast('🔀 Đã đảo lại vị trí các ô!');
    playSound('click', soundEnabled);
    saveProgress({ board: shuffled, shufflesLeft: nextS });
  };

  const handleRescue = () => {
    if (isPaused || isRescuing || showResumePrompt) return;
    if (rescueLeft <= 0) {
      onToast('Vòng này anh Trình đã cứu trợ rồi nha!');
      return;
    }
    const firstPair = findAnyValidPairOnBoard(board, dims.ROWS, dims.COLS);
    if (!firstPair) return;

    const nextR = rescueLeft - 1;
    setRescueLeft(nextR);
    setIsRescuing(true);
    playSound('rescue', soundEnabled);
    onToast('💖 Anh Trình đã ra tay dọn đường cho em bé rồi nè!');

    const path1 = findPathOnBoard(board, dims.ROWS, dims.COLS, firstPair[0].r, firstPair[0].c, firstPair[1].r, firstPair[1].c);
    executeMatch(
      firstPair[0].r, firstPair[0].c, firstPair[1].r, firstPair[1].c,
      path1, board, pairsLeft, score, lives,
      (afterBoard, afterPairs, afterScore, afterLives) => {
        if (afterPairs <= 0) {
          setIsRescuing(false);
          return;
        }
        setTimeout(() => {
          const secondPair = findAnyValidPairOnBoard(afterBoard, dims.ROWS, dims.COLS);
          if (secondPair) {
            const path2 = findPathOnBoard(afterBoard, dims.ROWS, dims.COLS, secondPair[0].r, secondPair[0].c, secondPair[1].r, secondPair[1].c);
            executeMatch(
              secondPair[0].r, secondPair[0].c, secondPair[1].r, secondPair[1].c,
              path2, afterBoard, afterPairs, afterScore, afterLives,
              () => setIsRescuing(false)
            );
          } else {
            setIsRescuing(false);
          }
        }, 160);
      }
    );
  };

  const handleClose = () => {
    saveProgress();
    onClose();
  };

  const pct = Math.min(100, (timeLeft / totalTime) * 100);
  const timerColor = pct > 50 ? '#00e676' : pct > 25 ? '#ffea00' : '#ff1744';
  const isDanger = !isZenMode && !isPaused && !showResumePrompt && timeLeft <= 10 && timeLeft > 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-2.5"
        >
          {/* Header */}
          <div className="w-[96%] max-w-[580px] text-white mb-2 text-center">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="text-xl font-bold text-amber-200 drop-shadow">
                Vòng {levelIndex + 1}
              </h2>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const nextZ = !isZenMode;
                    setIsZenMode(nextZ);
                    saveProgress({ isZenMode: nextZ });
                    onToast(nextZ ? '🌿 Đã bật Chế độ Thư giãn (Không tính giờ)' : '⏱️ Đã chuyển sang Chế độ Sinh tồn');
                  }}
                  className="px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 text-xs font-bold transition cursor-pointer"
                >
                  {isZenMode ? '🌿 Thư giãn' : '⏱️ Sinh tồn'}
                </button>
                <button
                  type="button"
                  onClick={onToggleSound}
                  className="px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 text-xs font-bold transition cursor-pointer"
                >
                  {soundEnabled ? '🔊 Loa' : '🔇 Tắt'}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap justify-between gap-2 text-xs sm:text-sm mt-1.5 bg-white/15 px-3 py-1.5 rounded-xl">
              <span>❤️ Mạng: <b>{lives}</b></span>
              <span>⭐ Điểm: <b>{score}</b></span>
              <span>🔥 Combo: <b>x{combo}</b></span>
              <span>🏆 Kỷ lục: <b>{highScore}</b></span>
            </div>

            <div className="text-xs text-cyan-200 font-semibold mt-1">
              {GRAVITY_LABELS[gravityMode]}
            </div>

            {isZenMode ? (
              <div className="text-xs text-emerald-300 font-bold mt-1.5">
                🌿 Chế độ Thư giãn — Vô hạn thời gian
              </div>
            ) : (
              <div className="w-full h-3 bg-white/20 rounded-full mt-1.5 overflow-hidden border border-white/40">
                <div
                  className="h-full transition-all duration-300"
                  style={{ width: `${pct}%`, backgroundColor: timerColor }}
                />
              </div>
            )}
          </div>

          {/* Board Wrapper — fixed min-width & min-height so overlays NEVER collapse! */}
          <div
            ref={wrapperRef}
            className={`relative p-2 bg-white/95 rounded-2xl shadow-2xl min-w-[min(320px,92vw)] min-h-[240px] max-w-[98vw] max-h-[66vh] overflow-auto border-[3px] border-transparent ${
              isDanger ? 'danger-pulse' : ''
            }`}
          >
            <canvas
              ref={canvasRef}
              className="absolute top-0 left-0 pointer-events-none z-10"
            />

            {/* Floating Score Popups */}
            {floatingScores.map((fs) => (
              <motion.div
                key={fs.id}
                initial={{ opacity: 1, y: 0, scale: 0.9 }}
                animate={{ opacity: 0, y: -42, scale: 1.25 }}
                transition={{ duration: 0.85, ease: 'easeOut' }}
                style={{
                  left: fs.left,
                  top: fs.top,
                  color:
                    fs.comboVal >= 6
                      ? '#e84393'
                      : fs.comboVal >= 4
                      ? '#ff4757'
                      : fs.comboVal >= 2
                      ? '#f39c12'
                      : '#00b894',
                }}
                className="absolute -translate-x-1/2 font-black text-base pointer-events-none z-30 drop-shadow whitespace-nowrap"
              >
                {fs.comboVal >= 3 ? `+${fs.points} 🔥x${fs.comboVal}!` : `+${fs.points}`}
              </motion.div>
            ))}

            {/* Match Sparkle Bursts */}
            {tileBursts.map((b) => (
              <div
                key={b.id}
                style={{ left: b.left, top: b.top }}
                className="absolute pointer-events-none z-30"
              >
                {b.sparks.map((s, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                    animate={{ x: s.dx, y: s.dy, scale: 1.1, opacity: 0 }}
                    transition={{ duration: 0.42, ease: 'easeOut' }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 text-xs"
                  >
                    ✨
                  </motion.span>
                ))}
              </div>
            ))}

            {/* Game Grid */}
            <div
              className="grid gap-[3px] justify-center"
              style={{ gridTemplateColumns: `repeat(${dims.COLS + 2}, auto)` }}
            >
              {board.map((row, r) =>
                row.map((val, c) => {
                  const isBoundary =
                    r === 0 || r === dims.ROWS + 1 || c === 0 || c === dims.COLS + 1;
                  const isSelected = selected && selected.r === r && selected.c === c;
                  const isHint = hintPair.some((p) => p.r === r && p.c === c);

                  if (isBoundary) {
                    return (
                      <div
                        key={`${r}-${c}`}
                        ref={(el) => { cellRefs.current[`${r}-${c}`] = el; }}
                        className="w-[32px] h-[34px] sm:w-[38px] sm:h-[40px] md:w-[44px] md:h-[46px] invisible"
                      />
                    );
                  }

                  if (val === 0) {
                    return (
                      <div
                        key={`${r}-${c}`}
                        ref={(el) => { cellRefs.current[`${r}-${c}`] = el; }}
                        className="w-[32px] h-[34px] sm:w-[38px] sm:h-[40px] md:w-[44px] md:h-[46px]"
                      />
                    );
                  }

                  return (
                    <motion.div
                      key={`${r}-${c}`}
                      ref={(el) => { cellRefs.current[`${r}-${c}`] = el; }}
                      animate={
                        shakeCell === `${r}-${c}`
                          ? { x: [0, -5, 5, -4, 4, 0] }
                          : { x: 0 }
                      }
                      transition={{ duration: 0.28 }}
                      whileTap={{ scale: 0.88 }}
                      onClick={() => handleCellClick(r, c)}
                      className={`w-[32px] h-[34px] sm:w-[38px] sm:h-[40px] md:w-[44px] md:h-[46px] rounded-lg flex items-center justify-center cursor-pointer select-none transition-shadow overflow-hidden ${
                        isSelected
                          ? 'pikachu-cell-selected z-10'
                          : isHint
                          ? 'pikachu-cell-hint'
                          : 'pikachu-cell'
                      }`}
                    >
                      {brokenSprites[val] ? (
                        <span className="text-lg">{getFallbackEmoji(val)}</span>
                      ) : (
                        <img
                          src={getPokemonSpriteUrl(val)}
                          alt={`pokemon-${val}`}
                          draggable={false}
                          onError={() =>
                            setBrokenSprites((prev) => ({ ...prev, [val]: true }))
                          }
                          className="w-[92%] h-[92%] object-contain pointer-events-none select-none"
                          style={{ imageRendering: 'pixelated' }}
                        />
                      )}
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Pause Overlay */}
            {isPaused && !showResumePrompt && (
              <div className="absolute inset-0 bg-white/95 z-20 rounded-xl flex flex-col items-center justify-center p-4 gap-2.5 text-center">
                <div className="text-xl font-bold text-rose-500">⏸ Đã tạm dừng</div>
                <p className="text-sm text-gray-500">Nghỉ ngơi xíu rồi chơi tiếp nha!</p>
                <button
                  type="button"
                  onClick={() => setIsPaused(false)}
                  className="w-56 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 text-white font-bold text-sm shadow cursor-pointer"
                >
                  ▶ Tiếp tục chơi
                </button>
              </div>
            )}

            {/* Resume Auto-Save Overlay */}
            {showResumePrompt && (
              <div className="absolute inset-0 bg-white/95 z-20 rounded-xl flex flex-col items-center justify-center p-5 gap-2.5 text-center">
                <div className="text-xl font-bold text-rose-500">💾 Có ván đang chơi dở!</div>
                <p className="text-sm text-gray-600 font-medium">{savedSummary}</p>
                <button
                  type="button"
                  onClick={resumeSavedGame}
                  className="w-60 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 text-white font-bold text-sm shadow hover:brightness-105 cursor-pointer"
                >
                  ▶ Chơi tiếp
                </button>
                <button
                  type="button"
                  onClick={startNewGame}
                  className="w-60 py-2.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm shadow cursor-pointer"
                >
                  🔄 Chơi mới từ Vòng 1
                </button>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex flex-wrap justify-center gap-2 mt-3 max-w-[580px]">
            <button
              type="button"
              onClick={handleUseHint}
              className="px-3.5 py-2 rounded-full bg-gradient-to-r from-blue-600 to-sky-400 text-white font-bold text-xs shadow cursor-pointer active:scale-95 transition"
            >
              💡 Gợi ý ({hintsLeft})
            </button>
            <button
              type="button"
              onClick={handleManualShuffle}
              className="px-3.5 py-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-400 text-white font-bold text-xs shadow cursor-pointer active:scale-95 transition"
            >
              🔀 Đảo ({shufflesLeft})
            </button>
            <button
              type="button"
              onClick={handleRescue}
              className="px-3.5 py-2 rounded-full bg-gradient-to-r from-pink-600 to-rose-400 text-white font-bold text-xs shadow cursor-pointer active:scale-95 transition"
            >
              💝 Anh Trình cứu ({rescueLeft})
            </button>
            <button
              type="button"
              onClick={() => {
                if (!showResumePrompt) setIsPaused((p) => !p);
              }}
              className="px-3.5 py-2 rounded-full bg-amber-300 text-gray-800 font-bold text-xs shadow cursor-pointer active:scale-95 transition"
            >
              {isPaused ? '▶ Tiếp' : '⏸ Dừng'}
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 rounded-full bg-rose-500 text-white font-bold text-xs shadow cursor-pointer active:scale-95 transition"
            >
              Đóng
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
