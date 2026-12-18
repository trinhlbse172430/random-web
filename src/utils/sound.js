// Web Audio API sound effects + gentle romantic Lo-fi / Music Box melody generator
let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playTone(freq, duration, type = 'sine', gainVal = 0.12, enabled = true) {
  if (!enabled) return;
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // ignore audio errors
  }
}

export function playSound(name, enabled = true) {
  if (!enabled) return;
  if (name === 'click') playTone(540, 0.06, 'sine', 0.08, true);
  else if (name === 'tick') playTone(880, 0.04, 'square', 0.04, true);
  else if (name === 'match') {
    playTone(587, 0.1, 'triangle', 0.14, true);
    setTimeout(() => playTone(880, 0.16, 'triangle', 0.14, true), 70);
  } else if (name === 'error') {
    playTone(220, 0.14, 'sawtooth', 0.08, true);
  } else if (name === 'rescue') {
    [523, 659, 784].forEach((f, i) =>
      setTimeout(() => playTone(f, 0.13, 'sine', 0.14, true), i * 70)
    );
  } else if (name === 'levelup') {
    [523, 659, 784, 1046].forEach((f, idx) =>
      setTimeout(() => playTone(f, 0.18, 'triangle', 0.15, true), idx * 90)
    );
  }
}

// Built-in gentle music-box loop (so music works even without an MP3 file!)
const MELODY_NOTES = [
  523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
  523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0,
];

let bgmTimer = null;
let noteIndex = 0;

export function startMusicBox() {
  if (bgmTimer) return;
  bgmTimer = setInterval(() => {
    const freq = MELODY_NOTES[noteIndex % MELODY_NOTES.length];
    noteIndex++;
    if (freq > 0) {
      playTone(freq, 0.55, 'sine', 0.045, true);
    }
  }, 460);
}

export function stopMusicBox() {
  if (bgmTimer) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }
}
