import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialSnakeState,
  DIRECTIONS,
  GRID_COLS,
  GRID_ROWS,
  isOppositeDirection,
  spawnFood,
  stepSnake,
} from './snakeLogic.js';

describe('snakeLogic', () => {
  it('starts centered with length 3 moving right', () => {
    const state = createInitialSnakeState(() => 0);
    assert.equal(state.snake.length, 3);
    assert.deepEqual(state.dir, DIRECTIONS.RIGHT);
    assert.equal(state.status, 'idle');
  });

  it('moves one cell per step and prevents 180-degree reversal', () => {
    const state = {
      ...createInitialSnakeState(() => 0),
      status: 'running',
      food: { x: 0, y: 0 },
    };
    assert.equal(isOppositeDirection(DIRECTIONS.LEFT, state.dir), true);
    const next = stepSnake(state, DIRECTIONS.LEFT);
    assert.deepEqual(next.dir, DIRECTIONS.RIGHT);
    assert.equal(next.snake[0].x, state.snake[0].x + 1);
  });

  it('detects wall collision', () => {
    const state = {
      snake: [
        { x: GRID_COLS - 1, y: 5 },
        { x: GRID_COLS - 2, y: 5 },
        { x: GRID_COLS - 3, y: 5 },
      ],
      dir: DIRECTIONS.RIGHT,
      food: { x: 0, y: 0 },
      score: 0,
      status: 'running',
    };
    const next = stepSnake(state, DIRECTIONS.RIGHT);
    assert.equal(next.status, 'over');
  });

  it('allows moving into vacating tail when not growing, and fails when growing', () => {
    // 2x2 loop where head (0,0) moves down into tail (0,1)
    const base = {
      snake: [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 1, y: 1 },
        { x: 0, y: 1 },
      ],
      dir: DIRECTIONS.LEFT,
      food: { x: 5, y: 5 },
      score: 0,
      status: 'running',
    };
    const ok = stepSnake(base, DIRECTIONS.DOWN);
    assert.equal(ok.status, 'running');
    assert.deepEqual(ok.snake[0], { x: 0, y: 1 });

    // If food is at (0,1) so snake grows, tail stays -> self-collision
    const growing = { ...base, food: { x: 0, y: 1 } };
    const hit = stepSnake(growing, DIRECTIONS.DOWN);
    assert.equal(hit.status, 'over');
  });

  it('grows and increments score by 10 when eating food', () => {
    const state = {
      snake: [
        { x: 5, y: 5 },
        { x: 4, y: 5 },
        { x: 3, y: 5 },
      ],
      dir: DIRECTIONS.RIGHT,
      food: { x: 6, y: 5 },
      score: 0,
      status: 'running',
    };
    const next = stepSnake(state, DIRECTIONS.RIGHT, () => 0);
    assert.equal(next.snake.length, 4);
    assert.equal(next.score, 10);
    assert.equal(next.status, 'running');
    assert.equal(
      next.snake.some((s) => s.x === next.food.x && s.y === next.food.y),
      false
    );
  });

  it('spawnFood never picks an occupied cell and returns null when board is full', () => {
    const almostFull = [];
    for (let y = 0; y < GRID_ROWS; y += 1) {
      for (let x = 0; x < GRID_COLS; x += 1) {
        if (!(x === 2 && y === 3)) {
          almostFull.push({ x, y });
        }
      }
    }
    assert.deepEqual(spawnFood(almostFull, GRID_COLS, GRID_ROWS, () => 0), { x: 2, y: 3 });

    const full = [...almostFull, { x: 2, y: 3 }];
    assert.equal(spawnFood(full, GRID_COLS, GRID_ROWS, () => 0), null);
  });

  it('sets status to won when final free cell is eaten', () => {
    const snake = [];
    for (let y = 0; y < GRID_ROWS; y += 1) {
      for (let x = 0; x < GRID_COLS; x += 1) {
        if (!(x === 1 && y === 0)) {
          snake.push({ x, y });
        }
      }
    }
    // Put head at (0,0) and food at (1,0)
    const filtered = snake.filter((s) => !(s.x === 0 && s.y === 0));
    const fullExceptOne = [{ x: 0, y: 0 }, ...filtered];
    const state = {
      snake: fullExceptOne,
      dir: DIRECTIONS.RIGHT,
      food: { x: 1, y: 0 },
      score: 100,
      status: 'running',
    };
    const next = stepSnake(state, DIRECTIONS.RIGHT, () => 0);
    assert.equal(next.status, 'won');
    assert.equal(next.food, null);
  });
});
