const DEFAULT_VOLUME = 0.45;
const COOLDOWN_MS = 2500;

const PLAYBACK_RATES = {
  cute: 1.0,
  happy: 1.12,
  surprised: 1.22,
  sleepy: 0.86,
  idle: 0.96,
};

let audioInstance = null;
let isUnlocked = false;
let isPlaying = false;
let lastPlayedAt = 0;

function getSoundUrl() {
  const base = import.meta.env.BASE_URL || '/';
  const normalized = base.endsWith('/') ? base : `${base}/`;
  return `${normalized}sounds/cat_meow.mp3`;
}

function getAudio() {
  if (typeof Audio === 'undefined') return null;
  if (!audioInstance) {
    try {
      const audio = new Audio(getSoundUrl());
      audio.preload = 'auto';
      audio.volume = DEFAULT_VOLUME;
      audio.addEventListener('ended', () => {
        isPlaying = false;
      });
      audio.addEventListener('error', () => {
        isPlaying = false;
      });
      audioInstance = audio;
    } catch {
      return null;
    }
  }
  return audioInstance;
}

export function preloadMeow() {
  const audio = getAudio();
  if (!audio) return;
  try {
    audio.load();
  } catch {
    // Gracefully ignore missing/unavailable audio
  }
}

export function unlockPetAudio() {
  isUnlocked = true;
}

export function playMeow(mood = 'cute') {
  if (!isUnlocked || isPlaying) return;

  const now = Date.now();
  if (now - lastPlayedAt < COOLDOWN_MS) return;

  const audio = getAudio();
  if (!audio) return;

  try {
    audio.volume = DEFAULT_VOLUME;
    audio.playbackRate = PLAYBACK_RATES[mood] ?? 1.0;
    audio.currentTime = 0;
    lastPlayedAt = now;
    isPlaying = true;

    const promise = audio.play();
    if (promise && typeof promise.catch === 'function') {
      promise.catch(() => {
        isPlaying = false;
      });
    }
  } catch {
    isPlaying = false;
  }
}
