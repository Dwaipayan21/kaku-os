export const ICON_SNAP_PX = 1;
export const OVERLAP_THRESHOLD_RATIO = 0.4;
export const DRAG_THRESHOLD_MOUSE_PX = 4;
export const DRAG_THRESHOLD_TOUCH_PX = 8;
export const ICON_STORAGE_KEY = 'kaku.desktop.icons.v1';

export function snap(pos, step = ICON_SNAP_PX) {
  const safeStep = step > 0 ? step : 1;
  return {
    x: Math.round(pos.x / safeStep) * safeStep,
    y: Math.round(pos.y / safeStep) * safeStep,
  };
}

export function clampToBounds(pos, size, bounds) {
  const maxX = Math.max(0, (bounds?.width || 0) - (size?.width || 0));
  const maxY = Math.max(0, (bounds?.height || 0) - (size?.height || 0));

  return {
    x: Math.round(Math.max(0, Math.min(pos.x, maxX))),
    y: Math.round(Math.max(0, Math.min(pos.y, maxY))),
  };
}

function getIntersectionArea(a, b) {
  const xOverlap = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x));
  const yOverlap = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
  return xOverlap * yOverlap;
}

function hasHeavyOverlap(candidateRect, others) {
  const candidateArea = Math.max(1, candidateRect.width * candidateRect.height);

  for (const other of others) {
    const otherArea = Math.max(1, other.width * other.height);
    const smallerArea = Math.min(candidateArea, otherArea);
    const overlapArea = getIntersectionArea(candidateRect, other);
    if (overlapArea / smallerArea > OVERLAP_THRESHOLD_RATIO) {
      return true;
    }
  }
  return false;
}

/**
 * If the dropped icon overlaps another icon by more than 40% of the smaller box's area,
 * nudges it to the nearest non-overlapping position via an outward spiral search
 * in steps of half an icon size, then clamps to bounds.
 */
export function resolveDrop(pos, size, others = [], bounds = { width: 0, height: 0 }) {
  const clampedStart = clampToBounds(pos, size, bounds);
  const startRect = { ...clampedStart, width: size.width, height: size.height };

  if (!hasHeavyOverlap(startRect, others)) {
    return clampedStart;
  }

  const stepX = Math.max(8, Math.round(size.width / 2));
  const stepY = Math.max(8, Math.round(size.height / 2));
  const maxRings = 24;

  for (let ring = 1; ring <= maxRings; ring += 1) {
    let bestCandidate = null;
    let bestDistSq = Infinity;

    for (let dy = -ring; dy <= ring; dy += 1) {
      for (let dx = -ring; dx <= ring; dx += 1) {
        if (Math.abs(dx) !== ring && Math.abs(dy) !== ring) continue;

        const raw = {
          x: clampedStart.x + dx * stepX,
          y: clampedStart.y + dy * stepY,
        };
        const candidate = clampToBounds(raw, size, bounds);
        const rect = { ...candidate, width: size.width, height: size.height };

        if (!hasHeavyOverlap(rect, others)) {
          const distSq =
            (candidate.x - clampedStart.x) ** 2 + (candidate.y - clampedStart.y) ** 2;
          if (distSq < bestDistSq) {
            bestDistSq = distSq;
            bestCandidate = candidate;
          }
        }
      }
    }

    if (bestCandidate) {
      return bestCandidate;
    }
  }

  return clampedStart;
}

export function sanitizePositions(raw, knownIds) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const source = raw.version === 1 && raw.positions && typeof raw.positions === 'object'
    ? raw.positions
    : raw;

  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    return {};
  }

  const validIds = knownIds instanceof Set ? knownIds : new Set(knownIds || []);
  const clean = {};

  for (const [id, coords] of Object.entries(source)) {
    if (validIds.size > 0 && !validIds.has(id)) continue;
    if (!coords || typeof coords !== 'object' || Array.isArray(coords)) continue;
    const x = Number(coords.x);
    const y = Number(coords.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    if (x < 0 || y < 0) continue;
    clean[id] = { x: Math.round(x), y: Math.round(y) };
  }

  return clean;
}

export function loadPositions(knownIds, storage = globalThis.localStorage) {
  try {
    if (!storage) return {};
    const raw = storage.getItem(ICON_STORAGE_KEY);
    if (!raw) return {};
    return sanitizePositions(JSON.parse(raw), knownIds);
  } catch {
    return {};
  }
}

export function savePositions(positions, storage = globalThis.localStorage) {
  try {
    if (!storage) return;
    storage.setItem(
      ICON_STORAGE_KEY,
      JSON.stringify({ version: 1, positions })
    );
  } catch {
    // Ignore storage errors
  }
}
