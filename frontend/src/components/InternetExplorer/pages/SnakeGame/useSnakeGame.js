import { useState, useEffect, useRef, useCallback } from 'react';
import {
  createInitialSnakeState,
  DIRECTIONS,
  isOppositeDirection,
  stepSnake,
} from './snakeLogic';

const BEST_SCORE_KEY = 'kaku.snake.best';
const BASE_TICK_MS = 140;
const MIN_TICK_MS = 70;
const SPEEDUP_STEP_MS = 4;

function loadBestScore() {
  try {
    const raw = localStorage.getItem(BEST_SCORE_KEY);
    if (raw === null) return 0;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score) {
  try {
    localStorage.setItem(BEST_SCORE_KEY, String(score));
  } catch {
    // Ignore storage errors
  }
}

function getDirectionFromKey(key) {
  switch (key.toLowerCase()) {
    case 'arrowup':
    case 'w':
      return DIRECTIONS.UP;
    case 'arrowdown':
    case 's':
      return DIRECTIONS.DOWN;
    case 'arrowleft':
    case 'a':
      return DIRECTIONS.LEFT;
    case 'arrowright':
    case 'd':
      return DIRECTIONS.RIGHT;
    default:
      return null;
  }
}

export function useSnakeGame({ isVisible, isWindowActive, containerRef }) {
  const [gameState, setGameState] = useState(() => createInitialSnakeState());
  const [bestScore, setBestScore] = useState(loadBestScore);
  const [isNewBest, setIsNewBest] = useState(false);
  const [pauseReason, setPauseReason] = useState(null); // 'focus' | 'manual' | null

  const stateRef = useRef(gameState);
  const bestScoreRef = useRef(bestScore);
  const dirQueueRef = useRef([]);
  const tickTimerRef = useRef(null);

  useEffect(() => {
    stateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    bestScoreRef.current = bestScore;
  }, [bestScore]);

  const clearTick = useCallback(() => {
    if (tickTimerRef.current !== null) {
      clearTimeout(tickTimerRef.current);
      tickTimerRef.current = null;
    }
  }, []);

  const focusBoard = useCallback(() => {
    containerRef.current?.focus();
  }, [containerRef]);

  const scheduleTickRef = useRef(null);

  const scheduleTick = useCallback(() => {
    clearTick();
    const current = stateRef.current;
    if (current.status !== 'running') return;

    const foodsEaten = Math.floor(current.score / 10);
    const delay = Math.max(
      MIN_TICK_MS,
      BASE_TICK_MS - Math.floor(foodsEaten / 5) * SPEEDUP_STEP_MS
    );

    tickTimerRef.current = setTimeout(() => {
      const prev = stateRef.current;
      if (prev.status !== 'running') return;

      const queuedDir = dirQueueRef.current.shift() || prev.dir;
      const next = stepSnake(prev, queuedDir);
      stateRef.current = next;
      setGameState(next);

      if (next.score > bestScoreRef.current) {
        bestScoreRef.current = next.score;
        setBestScore(next.score);
        setIsNewBest(true);
        saveBestScore(next.score);
      }

      if (next.status === 'running') {
        scheduleTickRef.current?.();
      }
    }, delay);
  }, [clearTick]);

  useEffect(() => {
    scheduleTickRef.current = scheduleTick;
  }, [scheduleTick]);

  const startGame = useCallback(() => {
    clearTick();
    dirQueueRef.current = [];
    setIsNewBest(false);
    setPauseReason(null);
    const fresh = { ...createInitialSnakeState(), status: 'running' };
    stateRef.current = fresh;
    setGameState(fresh);
    focusBoard();
    scheduleTick();
  }, [clearTick, focusBoard, scheduleTick]);

  const pauseGame = useCallback(
    (reason = 'manual') => {
      const current = stateRef.current;
      if (current.status !== 'running') return;
      clearTick();
      const paused = { ...current, status: 'paused' };
      stateRef.current = paused;
      setGameState(paused);
      setPauseReason(reason);
    },
    [clearTick]
  );

  const resumeGame = useCallback(() => {
    const current = stateRef.current;
    if (current.status !== 'paused') return;
    setPauseReason(null);
    const running = { ...current, status: 'running' };
    stateRef.current = running;
    setGameState(running);
    focusBoard();
    scheduleTick();
  }, [focusBoard, scheduleTick]);

  const togglePause = useCallback(() => {
    const status = stateRef.current.status;
    if (status === 'running') {
      pauseGame('manual');
    } else if (status === 'paused') {
      resumeGame();
    }
  }, [pauseGame, resumeGame]);

  const enqueueDirection = useCallback((dir) => {
    const current = stateRef.current;
    if (current.status !== 'running') return;

    const queue = dirQueueRef.current;
    if (queue.length >= 2) return;

    const referenceDir = queue.length > 0 ? queue[queue.length - 1] : current.dir;
    if (
      (dir.x === referenceDir.x && dir.y === referenceDir.y) ||
      isOppositeDirection(dir, referenceDir)
    ) {
      return;
    }

    queue.push(dir);
  }, []);

  // Auto-pause when tab hidden, window inactive, or browser tab hidden
  useEffect(() => {
    if (!isVisible || !isWindowActive || document.hidden) {
      pauseGame('focus');
    }
  }, [isVisible, isWindowActive, pauseGame]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        pauseGame('focus');
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      clearTick();
    };
  }, [pauseGame, clearTick]);

  const handleKeyDown = useCallback(
    (event) => {
      const targetTag = event.target?.tagName;
      const isButtonFocused = targetTag === 'BUTTON';

      if (event.key === ' ' || event.key === 'Enter') {
        if (isButtonFocused) return;
        const status = stateRef.current.status;
        if (status === 'idle') {
          event.preventDefault();
          startGame();
          return;
        }
        if (event.key === ' ' && (status === 'running' || status === 'paused')) {
          event.preventDefault();
          togglePause();
          return;
        }
      }

      if (event.key.toLowerCase() === 'p') {
        const status = stateRef.current.status;
        if (status === 'running' || status === 'paused') {
          event.preventDefault();
          togglePause();
          return;
        }
      }

      if (event.key.toLowerCase() === 'r') {
        if (stateRef.current.status !== 'idle') {
          event.preventDefault();
          startGame();
          return;
        }
      }

      const dir = getDirectionFromKey(event.key);
      if (dir) {
        event.preventDefault();
        if (!event.repeat) {
          enqueueDirection(dir);
        }
      }
    },
    [startGame, togglePause, enqueueDirection]
  );

  const handleBlur = useCallback(() => {
    if (stateRef.current.status === 'running') {
      pauseGame('focus');
    }
  }, [pauseGame]);

  return {
    gameState,
    bestScore,
    isNewBest,
    pauseReason,
    startGame,
    togglePause,
    enqueueDirection,
    handleKeyDown,
    handleBlur,
    focusBoard,
  };
}
