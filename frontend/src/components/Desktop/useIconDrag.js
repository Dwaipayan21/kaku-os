import { useState, useEffect, useRef, useCallback } from 'react';
import {
  clampToBounds,
  DRAG_THRESHOLD_MOUSE_PX,
  DRAG_THRESHOLD_TOUCH_PX,
  ICON_SNAP_PX,
  loadPositions,
  resolveDrop,
  savePositions,
  snap,
} from './iconLayout';

const FALLBACK_ICON_SIZE = { width: 78, height: 80 };

export function useIconDrag({ layerRef, knownIds, onSelect, onOpen }) {
  const [positions, setPositions] = useState(() => loadPositions(knownIds));
  const [draggingId, setDraggingId] = useState(null);
  const [bounds, setBounds] = useState({ width: 0, height: 0 });
  const [sizes, setSizes] = useState({});

  const iconElsRef = useRef(new Map());
  const dragRef = useRef(null);
  const rafRef = useRef(null);
  const didDragRef = useRef(false);
  const boundsRef = useRef(bounds);
  const positionsRef = useRef(positions);

  useEffect(() => {
    boundsRef.current = bounds;
  }, [bounds]);

  useEffect(() => {
    positionsRef.current = positions;
  }, [positions]);

  const registerIconRef = useCallback((id, el) => {
    if (el) {
      iconElsRef.current.set(id, el);
    } else {
      iconElsRef.current.delete(id);
    }
  }, []);

  const measureSizesAndBounds = useCallback(() => {
    const layer = layerRef.current;
    if (!layer) return;

    setBounds({
      width: layer.clientWidth,
      height: layer.clientHeight,
    });

    const nextSizes = {};
    iconElsRef.current.forEach((el, id) => {
      if (el.offsetWidth > 0 && el.offsetHeight > 0) {
        nextSizes[id] = {
          width: el.offsetWidth,
          height: el.offsetHeight,
        };
      }
    });
    setSizes(nextSizes);
  }, [layerRef]);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return undefined;

    measureSizesAndBounds();

    let observer = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        measureSizesAndBounds();
      });
      observer.observe(layer);
    }

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        measureSizesAndBounds();
      }).catch(() => {});
    }

    return () => {
      if (observer) observer.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [layerRef, measureSizesAndBounds]);

  const getIconSize = useCallback(
    (id) => {
      const el = iconElsRef.current.get(id);
      if (el && el.offsetWidth > 0 && el.offsetHeight > 0) {
        return { width: el.offsetWidth, height: el.offsetHeight };
      }
      return sizes[id] || FALLBACK_ICON_SIZE;
    },
    [sizes]
  );

  const getOtherRects = useCallback((excludeId) => {
    const layer = layerRef.current;
    if (!layer) return [];
    const layerRect = layer.getBoundingClientRect();
    const others = [];

    iconElsRef.current.forEach((el, id) => {
      if (id === excludeId) return;
      const rect = el.getBoundingClientRect();
      others.push({
        x: Math.round(rect.left - layerRect.left),
        y: Math.round(rect.top - layerRect.top),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      });
    });

    return others;
  }, [layerRef]);

  const commitPosition = useCallback(
    (id, rawPos) => {
      const currentBounds = boundsRef.current;
      const size = getIconSize(id);
      const others = getOtherRects(id);
      const snapped = snap(rawPos, ICON_SNAP_PX);
      const resolved = resolveDrop(snapped, size, others, currentBounds);

      setPositions((prev) => {
        const next = { ...prev, [id]: resolved };
        savePositions(next);
        return next;
      });
    },
    [getIconSize, getOtherRects]
  );

  const resetLayout = useCallback(() => {
    setPositions({});
    savePositions({});
  }, []);

  const cancelDrag = useCallback(() => {
    const drag = dragRef.current;
    if (!drag) return;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const el = iconElsRef.current.get(drag.id);
    if (el) {
      el.style.transform = '';
    }
    dragRef.current = null;
    setDraggingId(null);
  }, []);

  // Escape reverts active drag
  useEffect(() => {
    if (!draggingId) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        cancelDrag();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [draggingId, cancelDrag]);

  const getRenderedPosition = useCallback(
    (id) => {
      const intended = positions[id];
      if (!intended) return null;
      if (bounds.width <= 0 || bounds.height <= 0) return intended;
      return clampToBounds(intended, getIconSize(id), bounds);
    },
    [positions, bounds, getIconSize]
  );

  const getIconHandlers = useCallback(
    (item) => ({
      onPointerDown: (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;

        onSelect(item.id);

        const layer = layerRef.current;
        const el = e.currentTarget;
        if (!layer || !el) return;

        const layerRect = layer.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        const startX = elRect.left - layerRect.left;
        const startY = elRect.top - layerRect.top;

        dragRef.current = {
          id: item.id,
          pointerId: e.pointerId,
          pointerType: e.pointerType,
          startClientX: e.clientX,
          startClientY: e.clientY,
          startX,
          startY,
          size: { width: elRect.width, height: elRect.height },
          bounds: { width: layer.clientWidth, height: layer.clientHeight },
          threshold:
            e.pointerType === 'mouse' ? DRAG_THRESHOLD_MOUSE_PX : DRAG_THRESHOLD_TOUCH_PX,
          active: false,
          dx: 0,
          dy: 0,
        };

        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          // Ignore capture errors
        }
      },

      onPointerMove: (e) => {
        const drag = dragRef.current;
        if (!drag || drag.id !== item.id || drag.pointerId !== e.pointerId) return;

        const rawDx = e.clientX - drag.startClientX;
        const rawDy = e.clientY - drag.startClientY;

        if (!drag.active) {
          if (Math.hypot(rawDx, rawDy) < drag.threshold) return;
          drag.active = true;
          setDraggingId(item.id);
        }

        const clamped = clampToBounds(
          { x: drag.startX + rawDx, y: drag.startY + rawDy },
          drag.size,
          drag.bounds
        );
        drag.dx = clamped.x - drag.startX;
        drag.dy = clamped.y - drag.startY;

        const el = iconElsRef.current.get(item.id);
        if (!el) return;

        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
        }
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = null;
          if (dragRef.current?.id === item.id) {
            el.style.transform = `translate3d(${drag.dx}px, ${drag.dy}px, 0)`;
          }
        });
      },

      onPointerUp: (e) => {
        const drag = dragRef.current;
        if (!drag || drag.id !== item.id || drag.pointerId !== e.pointerId) return;

        try {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore release errors
        }

        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }

        const wasDrag = drag.active;
        const finalPos = {
          x: drag.startX + drag.dx,
          y: drag.startY + drag.dy,
        };
        dragRef.current = null;

        const el = iconElsRef.current.get(item.id);
        if (el) {
          el.style.transform = '';
        }
        setDraggingId(null);

        if (wasDrag) {
          didDragRef.current = true;
          const suppressClick = (clickEvent) => {
            clickEvent.preventDefault();
            clickEvent.stopPropagation();
          };
          window.addEventListener('click', suppressClick, { capture: true, once: true });
          setTimeout(() => {
            didDragRef.current = false;
            window.removeEventListener('click', suppressClick, { capture: true });
          }, 50);
          commitPosition(item.id, finalPos);
        } else if (e.pointerType === 'touch') {
          onOpen(item);
        }
      },

      onPointerCancel: (e) => {
        if (dragRef.current?.id === item.id && dragRef.current.pointerId === e.pointerId) {
          cancelDrag();
        }
      },

      onLostPointerCapture: (e) => {
        if (dragRef.current?.id === item.id && dragRef.current.pointerId === e.pointerId) {
          cancelDrag();
        }
      },

      onClickCapture: (e) => {
        if (didDragRef.current) {
          e.preventDefault();
          e.stopPropagation();
        }
      },

      onClick: (e) => {
        e.stopPropagation();
        onSelect(item.id);
      },

      onDoubleClick: (e) => {
        e.stopPropagation();
        if (!didDragRef.current) {
          onOpen(item);
        }
      },

      onKeyDown: (e) => {
        if (e.key === 'Enter') {
          onOpen(item);
          return;
        }

        if (!e.shiftKey) return;
        const step = e.ctrlKey ? 32 : 8;
        let dx = 0;
        let dy = 0;
        if (e.key === 'ArrowLeft') dx = -step;
        else if (e.key === 'ArrowRight') dx = step;
        else if (e.key === 'ArrowUp') dy = -step;
        else if (e.key === 'ArrowDown') dy = step;
        else return;

        e.preventDefault();
        const rendered = getRenderedPosition(item.id);
        let basePos = rendered;

        if (!basePos) {
          const layer = layerRef.current;
          const el = e.currentTarget;
          if (!layer || !el) return;
          const layerRect = layer.getBoundingClientRect();
          const elRect = el.getBoundingClientRect();
          basePos = {
            x: elRect.left - layerRect.left,
            y: elRect.top - layerRect.top,
          };
        }

        commitPosition(item.id, { x: basePos.x + dx, y: basePos.y + dy });
      },
    }),
    [layerRef, onSelect, onOpen, commitPosition, cancelDrag, getRenderedPosition]
  );

  return {
    positions,
    draggingId,
    registerIconRef,
    getRenderedPosition,
    getIconSize,
    getIconHandlers,
    resetLayout,
  };
}
