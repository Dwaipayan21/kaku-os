export const PET_STATE = {
  IDLE: 'idle',
  WALKING: 'walking',
  SLEEPING: 'sleeping',
  PLAYING: 'playing',
  DRAGGING: 'dragging',
  FALLING: 'falling',
};

export const PET_WIDTH = 96;
export const PET_HEIGHT = 80;
export const WALK_SPEED = 110;

const frameUrl = (prefix, index) => `/pet/frames/${prefix}-${index}.png`;

const numberedFrames = (prefix, count) =>
  Array.from({ length: count }, (_, index) => `/pet/frames/${prefix}-${index}.png`);
const repeatFrame = (prefix, index, count) =>
  Array.from({ length: count }, () => frameUrl(prefix, index));

export const PET_FRAMES = {
  [PET_STATE.IDLE]: [
    ...repeatFrame('idle', 0, 4),
    ...repeatFrame('idle', 1, 3),
    ...repeatFrame('idle', 2, 3),
    ...repeatFrame('idle', 3, 2),
  ],
  look: numberedFrames('look', 4),
  [PET_STATE.WALKING]: numberedFrames('walking', 8),
  [PET_STATE.SLEEPING]: [
    ...repeatFrame('sleeping', 0, 2),
    ...repeatFrame('sleeping', 1, 2),
    ...repeatFrame('sleeping', 2, 2),
    ...repeatFrame('sleeping', 3, 2),
  ],
  [PET_STATE.PLAYING]: numberedFrames('playing', 4),
  [PET_STATE.DRAGGING]: ['/pet/frames/look-2.png'],
  [PET_STATE.FALLING]: ['/pet/frames/playing-1.png'],
};

export const PET_FRAME_RATES = {
  [PET_STATE.IDLE]: 3,
  look: 4,
  [PET_STATE.WALKING]: 11,
  [PET_STATE.SLEEPING]: 2,
  [PET_STATE.PLAYING]: 10,
  [PET_STATE.DRAGGING]: 1,
  [PET_STATE.FALLING]: 8,
};

export function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function clampPetX(value, viewportWidth) {
  return Math.max(0, Math.min(value, viewportWidth - PET_WIDTH));
}

export function easeInOutSine(progress) {
  return -(Math.cos(Math.PI * progress) - 1) / 2;
}

export function getWalkTarget(currentX, viewportWidth, previousDirection, pointerX, pointerIsRecent) {
  const maxX = Math.max(0, viewportWidth - PET_WIDTH);
  let targetX;

  if (
    pointerIsRecent &&
    Number.isFinite(pointerX) &&
    Math.abs(pointerX - (currentX + PET_WIDTH / 2)) > 60 &&
    Math.random() < 0.28
  ) {
    const chaseDistance = Math.max(-210, Math.min(210, pointerX - (currentX + PET_WIDTH / 2)));
    targetX = clampPetX(currentX + chaseDistance, viewportWidth);
  } else {
    const atLeftEdge = currentX < 24;
    const atRightEdge = currentX > maxX - 24;
    let direction = atLeftEdge
      ? 1
      : atRightEdge
        ? -1
        : Math.random() < 0.5 ? -1 : 1;
    if (!atLeftEdge && !atRightEdge && direction === previousDirection && Math.random() < 0.35) {
      direction *= -1;
    }
    targetX = clampPetX(currentX + direction * randomBetween(100, 200), viewportWidth);
  }

  const distance = Math.abs(targetX - currentX);
  return {
    x: targetX,
    direction: targetX < currentX ? -1 : 1,
    duration: distance / WALK_SPEED,
  };
}
