export const GRID_COLS = 20;
export const GRID_ROWS = 16;

export const DIRECTIONS = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

export function isOppositeDirection(a, b) {
  return a && b && a.x === -b.x && a.y === -b.y;
}

export function spawnFood(snake, cols = GRID_COLS, rows = GRID_ROWS, randomFn = Math.random) {
  const occupied = new Set(snake.map((seg) => `${seg.x},${seg.y}`));
  const freeCells = [];

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      if (!occupied.has(`${x},${y}`)) {
        freeCells.push({ x, y });
      }
    }
  }

  if (freeCells.length === 0) {
    return null;
  }

  const index = Math.floor(randomFn() * freeCells.length);
  return freeCells[Math.min(index, freeCells.length - 1)];
}

export function createInitialSnakeState(randomFn = Math.random) {
  const centerX = Math.floor(GRID_COLS / 2);
  const centerY = Math.floor(GRID_ROWS / 2);
  const snake = [
    { x: centerX, y: centerY },
    { x: centerX - 1, y: centerY },
    { x: centerX - 2, y: centerY },
  ];

  return {
    snake,
    dir: DIRECTIONS.RIGHT,
    food: spawnFood(snake, GRID_COLS, GRID_ROWS, randomFn),
    score: 0,
    status: 'idle',
  };
}

export function stepSnake(state, nextDir = state.dir, randomFn = Math.random) {
  if (state.status !== 'running') {
    return state;
  }

  const appliedDir = isOppositeDirection(nextDir, state.dir) ? state.dir : nextDir;
  const head = state.snake[0];
  const nextHead = {
    x: head.x + appliedDir.x,
    y: head.y + appliedDir.y,
  };

  // Wall collision
  if (
    nextHead.x < 0 ||
    nextHead.x >= GRID_COLS ||
    nextHead.y < 0 ||
    nextHead.y >= GRID_ROWS
  ) {
    return {
      ...state,
      dir: appliedDir,
      status: 'over',
    };
  }

  const willGrow =
    state.food !== null &&
    nextHead.x === state.food.x &&
    nextHead.y === state.food.y;

  // Tail cell vacates this tick unless growing
  const bodyToCheck = willGrow ? state.snake : state.snake.slice(0, -1);
  const hitSelf = bodyToCheck.some(
    (seg) => seg.x === nextHead.x && seg.y === nextHead.y
  );

  if (hitSelf) {
    return {
      ...state,
      dir: appliedDir,
      status: 'over',
    };
  }

  const nextSnake = willGrow
    ? [nextHead, ...state.snake]
    : [nextHead, ...state.snake.slice(0, -1)];

  if (!willGrow) {
    return {
      ...state,
      snake: nextSnake,
      dir: appliedDir,
    };
  }

  const nextScore = state.score + 10;
  const nextFood = spawnFood(nextSnake, GRID_COLS, GRID_ROWS, randomFn);

  return {
    ...state,
    snake: nextSnake,
    dir: appliedDir,
    food: nextFood,
    score: nextScore,
    status: nextFood === null ? 'won' : 'running',
  };
}
