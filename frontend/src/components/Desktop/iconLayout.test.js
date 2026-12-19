import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  clampToBounds,
  ICON_SNAP_PX,
  loadPositions,
  resolveDrop,
  sanitizePositions,
  snap,
} from './iconLayout.js';

describe('iconLayout', () => {
  it('clampToBounds keeps the full box in bounds on all four edges', () => {
    const size = { width: 78, height: 80 };
    const bounds = { width: 800, height: 600 };

    assert.deepEqual(clampToBounds({ x: -20, y: -10 }, size, bounds), { x: 0, y: 0 });
    assert.deepEqual(clampToBounds({ x: 900, y: 700 }, size, bounds), {
      x: 800 - 78,
      y: 600 - 80,
    });
    assert.deepEqual(clampToBounds({ x: 120, y: 150 }, size, bounds), { x: 120, y: 150 });

    // Bounds smaller than icon clamps to (0, 0)
    assert.deepEqual(clampToBounds({ x: 50, y: 50 }, size, { width: 40, height: 40 }), {
      x: 0,
      y: 0,
    });
  });

  it('snap snaps with step 1 and step 8', () => {
    assert.equal(ICON_SNAP_PX, 1);
    assert.deepEqual(snap({ x: 13.4, y: 27.6 }, 1), { x: 13, y: 28 });
    assert.deepEqual(snap({ x: 13, y: 27 }, 8), { x: 16, y: 24 });
  });

  it('resolveDrop leaves non-overlapping position unchanged and nudges heavy overlap', () => {
    const size = { width: 78, height: 80 };
    const bounds = { width: 800, height: 600 };
    const others = [{ x: 100, y: 100, width: 78, height: 80 }];

    // Far away -> unchanged
    assert.deepEqual(resolveDrop({ x: 300, y: 300 }, size, others, bounds), {
      x: 300,
      y: 300,
    });

    // Exact overlap -> nudged to a non-overlapping spot inside bounds
    const nudged = resolveDrop({ x: 100, y: 100 }, size, others, bounds);
    assert.notDeepEqual(nudged, { x: 100, y: 100 });
    assert.equal(nudged.x >= 0 && nudged.x <= bounds.width - size.width, true);
    assert.equal(nudged.y >= 0 && nudged.y <= bounds.height - size.height, true);
  });

  it('resolveDrop terminates and returns a valid position in a crowded corner', () => {
    const size = { width: 78, height: 80 };
    const bounds = { width: 200, height: 200 };
    const others = [
      { x: 0, y: 0, width: 78, height: 80 },
      { x: 78, y: 0, width: 78, height: 80 },
      { x: 0, y: 80, width: 78, height: 80 },
    ];
    const res = resolveDrop({ x: 0, y: 0 }, size, others, bounds);
    assert.equal(res.x >= 0 && res.x <= bounds.width - size.width, true);
    assert.equal(res.y >= 0 && res.y <= bounds.height - size.height, true);
  });

  it('sanitizePositions and loadPositions drop invalid entries and handle corrupt JSON', () => {
    const known = new Set(['disk-a', 'notepad']);
    const dirty = {
      version: 1,
      positions: {
        'disk-a': { x: 100, y: 200 },
        unknown: { x: 10, y: 10 },
        notepad: { x: 'bad', y: 50 },
        negative: { x: -5, y: 10 },
        nanCase: { x: NaN, y: 10 },
      },
    };
    assert.deepEqual(sanitizePositions(dirty, known), {
      'disk-a': { x: 100, y: 200 },
    });

    const corruptStorage = { getItem: () => '{corrupt-json' };
    assert.deepEqual(loadPositions(known, corruptStorage), {});
  });
});
