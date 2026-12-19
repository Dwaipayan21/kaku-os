import { useEffect, useRef, useState } from 'react';
import { DIRECTIONS, GRID_COLS, GRID_ROWS } from './snakeLogic';
import { useSnakeGame } from './useSnakeGame';
import './SnakeGame.css';

function formatScore(n) {
  return String(n).padStart(4, '0');
}

export function SnakeGame({ isVisible = true, isWindowActive = true }) {
  const containerRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const [cellSize, setCellSize] = useState(16);

  const {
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
  } = useSnakeGame({ isVisible, isWindowActive, containerRef });

  // Measure available stage area and compute integer cell size
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === 'undefined') return undefined;

    const updateSize = () => {
      const availW = Math.max(120, stage.clientWidth - 8);
      const availH = Math.max(96, stage.clientHeight - 8);
      const nextCell = Math.max(6, Math.floor(Math.min(availW / GRID_COLS, availH / GRID_ROWS)));
      setCellSize(nextCell);
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // Render crisp pixel grid, food, and snake
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const cssWidth = GRID_COLS * cellSize;
    const cssHeight = GRID_ROWS * cellSize;

    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    canvas.style.width = `${cssWidth}px`;
    canvas.style.height = `${cssHeight}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;

    // Board background
    ctx.fillStyle = '#A9C29B';
    ctx.fillRect(0, 0, cssWidth, cssHeight);

    // Faint 1px grid
    ctx.fillStyle = 'rgba(15, 42, 27, 0.08)';
    for (let x = 1; x < GRID_COLS; x += 1) {
      ctx.fillRect(x * cellSize, 0, 1, cssHeight);
    }
    for (let y = 1; y < GRID_ROWS; y += 1) {
      ctx.fillRect(0, y * cellSize, cssWidth, 1);
    }

    // Food
    if (gameState.food) {
      const pad = cellSize >= 10 ? 1 : 0;
      ctx.fillStyle = '#B5453A';
      ctx.fillRect(
        gameState.food.x * cellSize + pad,
        gameState.food.y * cellSize + pad,
        cellSize - pad * 2,
        cellSize - pad * 2
      );
    }

    // Snake (tail to head)
    for (let i = gameState.snake.length - 1; i >= 0; i -= 1) {
      const seg = gameState.snake[i];
      ctx.fillStyle = i === 0 ? '#0F2A1B' : '#1E3D2B';
      const pad = cellSize >= 12 ? 1 : 0;
      ctx.fillRect(
        seg.x * cellSize + pad,
        seg.y * cellSize + pad,
        cellSize - pad * 2,
        cellSize - pad * 2
      );
    }
  }, [gameState, cellSize]);

  const { status, score } = gameState;

  return (
    <div
      ref={containerRef}
      className="kaku-snake"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      aria-label="Snake Game"
    >
      <div className="kaku-snake-header">
        <div className="kaku-snake-scores bevel-sunken" aria-live="polite">
          <span>SCORE {formatScore(score)}</span>
          <span>BEST {formatScore(bestScore)}</span>
        </div>

        <div className="kaku-snake-controls">
          <button
            type="button"
            className="retro-button kaku-snake-btn"
            onClick={startGame}
            disabled={status === 'running'}
          >
            Start
          </button>
          <button
            type="button"
            className="retro-button kaku-snake-btn"
            onClick={togglePause}
            disabled={status !== 'running' && status !== 'paused'}
          >
            {status === 'paused' ? 'Resume' : 'Pause'}
          </button>
          <button
            type="button"
            className="retro-button kaku-snake-btn"
            onClick={startGame}
            disabled={status === 'idle'}
          >
            Restart
          </button>
        </div>
      </div>

      <div ref={stageRef} className="kaku-snake-stage" onClick={focusBoard}>
        <div className="kaku-snake-board-wrap">
          <canvas ref={canvasRef} className="kaku-snake-canvas" />

          {status === 'idle' ? (
            <div className="kaku-snake-overlay">
              <p className="kaku-snake-overlay-title">PRESS START</p>
              <p className="kaku-snake-overlay-sub">Arrows / WASD to move, Space to pause</p>
              <button type="button" className="retro-button kaku-snake-btn" onClick={startGame}>
                Start Game
              </button>
            </div>
          ) : null}

          {status === 'paused' ? (
            <div className="kaku-snake-overlay">
              <p className="kaku-snake-overlay-title">PAUSED</p>
              <p className="kaku-snake-overlay-sub">
                {pauseReason === 'focus'
                  ? 'Paused (focus lost). Click Resume to continue.'
                  : 'Press Space or Resume to continue.'}
              </p>
              <button type="button" className="retro-button kaku-snake-btn" onClick={togglePause}>
                Resume
              </button>
            </div>
          ) : null}

          {status === 'over' ? (
            <div className="kaku-snake-overlay">
              <p className="kaku-snake-overlay-title">GAME OVER</p>
              <p className="kaku-snake-overlay-sub">
                Score: {score}
                {isNewBest ? ' — New best!' : ''}
              </p>
              <button type="button" className="retro-button kaku-snake-btn" onClick={startGame}>
                Restart
              </button>
            </div>
          ) : null}

          {status === 'won' ? (
            <div className="kaku-snake-overlay">
              <p className="kaku-snake-overlay-title">YOU WIN</p>
              <p className="kaku-snake-overlay-sub">Score: {score}</p>
              <button type="button" className="retro-button kaku-snake-btn" onClick={startGame}>
                Play Again
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <div className="kaku-snake-dpad" aria-label="Touch controls">
        <div className="kaku-snake-dpad-grid">
          <button
            type="button"
            className="retro-button kaku-snake-dpad-up"
            aria-label="Up"
            onClick={() => enqueueDirection(DIRECTIONS.UP)}
          >
            ▲
          </button>
          <button
            type="button"
            className="retro-button kaku-snake-dpad-left"
            aria-label="Left"
            onClick={() => enqueueDirection(DIRECTIONS.LEFT)}
          >
            ◄
          </button>
          <button
            type="button"
            className="retro-button kaku-snake-dpad-down"
            aria-label="Down"
            onClick={() => enqueueDirection(DIRECTIONS.DOWN)}
          >
            ▼
          </button>
          <button
            type="button"
            className="retro-button kaku-snake-dpad-right"
            aria-label="Right"
            onClick={() => enqueueDirection(DIRECTIONS.RIGHT)}
          >
            ►
          </button>
        </div>
        <button
          type="button"
          className="retro-button kaku-snake-btn"
          onClick={togglePause}
          disabled={status !== 'running' && status !== 'paused'}
        >
          {status === 'paused' ? 'Resume' : 'Pause'}
        </button>
      </div>
    </div>
  );
}
