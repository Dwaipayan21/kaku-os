import { useState, useEffect, useRef, useCallback } from 'react';
import { requestRoast } from './roastClient';
import { measureAnchorRow } from './caretMetrics';

const MIN_SEND_INTERVAL_MS = 600;
const MAX_IN_FLIGHT = 2;
const DEDUPE_WINDOW_MS = 30000;
const BACKOFF_DEFAULT_MS = 20000;
const FADE_IN_MS = 350;
const HOLD_MS = 4500;
const FADE_OUT_MS = 600;
const EARLY_OUT_MS = 200;
const MAX_VISIBLE = 2;
const OVERLAP_THRESHOLD_PX = 38;

export function useRoastAnnotations({ textareaRef, value }) {
  const [annotations, setAnnotations] = useState([]);

  const valueRef = useRef(value);
  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  const mountedRef = useRef(true);
  const inFlightRef = useRef(new Map()); // id -> AbortController
  const timersRef = useRef(new Map()); // id -> Set<timeoutId>
  const lastSendAtRef = useRef(0);
  const backoffUntilRef = useRef(0);
  const consecutiveFailuresRef = useRef(0);
  const recentRoastsRef = useRef([]); // up to 3 strings
  const recentLinesRef = useRef(new Map()); // trimmedLine -> timestamp
  const idCounterRef = useRef(0);

  const clearTimersFor = useCallback((id) => {
    const set = timersRef.current.get(id);
    if (set) {
      set.forEach((t) => clearTimeout(t));
      timersRef.current.delete(id);
    }
  }, []);

  const addTimerFor = useCallback((id, fn, delayMs) => {
    let set = timersRef.current.get(id);
    if (!set) {
      set = new Set();
      timersRef.current.set(id, set);
    }
    const t = setTimeout(() => {
      set.delete(t);
      fn();
    }, delayMs);
    set.add(t);
    return t;
  }, []);

  const removeAnnotation = useCallback(
    (id) => {
      clearTimersFor(id);
      if (!mountedRef.current) return;
      setAnnotations((prev) => prev.filter((a) => a.id !== id));
    },
    [clearTimersFor]
  );

  const fadeOutAnnotation = useCallback(
    (id, durationMs = FADE_OUT_MS) => {
      clearTimersFor(id);
      if (!mountedRef.current) return;
      setAnnotations((prev) =>
        prev.map((a) => (a.id === id ? { ...a, phase: 'out', outDurationMs: durationMs } : a))
      );
      addTimerFor(id, () => removeAnnotation(id), durationMs);
    },
    [clearTimersFor, addTimerFor, removeAnnotation]
  );

  const clearAnnotations = useCallback(() => {
    inFlightRef.current.forEach((ctrl) => ctrl.abort());
    inFlightRef.current.clear();
    timersRef.current.forEach((set) => set.forEach((t) => clearTimeout(t)));
    timersRef.current.clear();
    if (mountedRef.current) {
      setAnnotations([]);
    }
  }, []);

  // Cleanup everything on real unmount
  useEffect(() => {
    mountedRef.current = true;
    const inFlight = inFlightRef.current;
    const timers = timersRef.current;
    return () => {
      mountedRef.current = false;
      inFlight.forEach((ctrl) => ctrl.abort());
      inFlight.clear();
      timers.forEach((set) => set.forEach((t) => clearTimeout(t)));
      timers.clear();
    };
  }, []);

  // Anchor invalidation when editor value changes
  useEffect(() => {
    setAnnotations((prev) => {
      const toFade = [];
      for (const ann of prev) {
        const expectedStart = ann.anchorOffset - ann.line.length;
        const stillValid =
          expectedStart >= 0 &&
          value.slice(expectedStart, ann.anchorOffset) === ann.line &&
          value[ann.anchorOffset] === '\n';

        if (!stillValid) {
          toFade.push(ann.id);
        }
      }

      if (toFade.length === 0) return prev;

      return prev.map((ann) => {
        if (!toFade.includes(ann.id)) return ann;
        if (ann.phase === 'pending') {
          const ctrl = inFlightRef.current.get(ann.id);
          if (ctrl) {
            ctrl.abort();
            inFlightRef.current.delete(ann.id);
          }
          clearTimersFor(ann.id);
          return null;
        }
        if (ann.phase !== 'out') {
          clearTimersFor(ann.id);
          addTimerFor(ann.id, () => removeAnnotation(ann.id), EARLY_OUT_MS);
          return { ...ann, phase: 'out', outDurationMs: EARLY_OUT_MS };
        }
        return ann;
      }).filter(Boolean);
    });
  }, [value, clearTimersFor, addTimerFor, removeAnnotation]);

  // Re-measure visible annotations on scroll, resize, or value change
  const remeasureAll = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    setAnnotations((prev) => {
      let changed = false;
      const next = prev.map((ann) => {
        if (ann.phase === 'pending') return ann;
        const metrics = measureAnchorRow(textarea, valueRef.current, ann.anchorOffset);
        if (!metrics) return ann;
        if (metrics.top !== ann.top) {
          changed = true;
          return { ...ann, top: metrics.top };
        }
        return ann;
      });
      return changed ? next : prev;
    });
  }, [textareaRef]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return undefined;

    let rafId = null;
    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        remeasureAll();
      });
    };

    textarea.addEventListener('scroll', handleScroll, { passive: true });

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        remeasureAll();
      });
      resizeObserver.observe(textarea);
    }

    return () => {
      textarea.removeEventListener('scroll', handleScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [textareaRef, remeasureAll]);

  useEffect(() => {
    remeasureAll();
  }, [value, remeasureAll]);

  const handleKeyDown = useCallback(
    async (event) => {
      if (event.key !== 'Enter') return;
      if (event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
      if (event.nativeEvent?.isComposing || event.isComposing || event.keyCode === 229) return;
      if (event.repeat) return;

      const textarea = event.currentTarget;
      const { selectionStart, selectionEnd } = textarea;
      if (selectionStart !== selectionEnd) return;

      const currentVal = valueRef.current;
      const lineStart = currentVal.lastIndexOf('\n', selectionStart - 1) + 1;
      const nextNewline = currentVal.indexOf('\n', selectionStart);
      const lineEnd = nextNewline === -1 ? currentVal.length : nextNewline;

      // Mid-line Enter splits the line and does not roast
      const afterCaret = currentVal.slice(selectionStart, lineEnd);
      if (afterCaret.trim().length > 0) return;

      const fullLine = currentVal.slice(lineStart, selectionStart);
      const trimmedLine = fullLine.trim();
      if (trimmedLine.length === 0) return;

      const now = Date.now();
      if (now < backoffUntilRef.current) return;
      if (now - lastSendAtRef.current < MIN_SEND_INTERVAL_MS) return;
      if (inFlightRef.current.size >= MAX_IN_FLIGHT) return;

      // Dedupe identical line within 30s
      for (const [k, ts] of recentLinesRef.current.entries()) {
        if (now - ts > DEDUPE_WINDOW_MS) {
          recentLinesRef.current.delete(k);
        }
      }
      const prevTs = recentLinesRef.current.get(trimmedLine);
      if (prevTs && now - prevTs < DEDUPE_WINDOW_MS) return;

      lastSendAtRef.current = now;
      recentLinesRef.current.set(trimmedLine, now);

      const id = `roast-${++idCounterRef.current}`;
      const anchorOffset = selectionStart;
      const payloadText = trimmedLine.length > 300 ? trimmedLine.slice(-300) : trimmedLine;
      const recentSnapshot = [...recentRoastsRef.current];

      const controller = new AbortController();
      inFlightRef.current.set(id, controller);

      setAnnotations((prev) => [
        ...prev,
        {
          id,
          line: fullLine,
          anchorOffset,
          text: null,
          phase: 'pending',
          top: 0,
        },
      ]);

      const result = await requestRoast({
        text: payloadText,
        recent: recentSnapshot,
        signal: controller.signal,
      });

      inFlightRef.current.delete(id);
      if (!mountedRef.current || controller.signal.aborted) {
        removeAnnotation(id);
        return;
      }

      if (result.rateLimited) {
        backoffUntilRef.current = Date.now() + (result.retryAfterMs || BACKOFF_DEFAULT_MS);
        removeAnnotation(id);
        return;
      }

      if (result.failed) {
        consecutiveFailuresRef.current += 1;
        if (consecutiveFailuresRef.current >= 3) {
          backoffUntilRef.current = Date.now() + BACKOFF_DEFAULT_MS;
        }
        removeAnnotation(id);
        return;
      }

      consecutiveFailuresRef.current = 0;

      if (!result.roast) {
        removeAnnotation(id);
        return;
      }

      // Wait for webfont (VT323) before first measurement
      if (document.fonts?.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // Ignore font readiness errors
        }
      }

      if (!mountedRef.current || controller.signal.aborted) {
        removeAnnotation(id);
        return;
      }

      // Re-verify anchor is still valid before showing
      const latestVal = valueRef.current;
      const expectedStart = anchorOffset - fullLine.length;
      const stillValid =
        expectedStart >= 0 &&
        latestVal.slice(expectedStart, anchorOffset) === fullLine &&
        latestVal[anchorOffset] === '\n';

      if (!stillValid || !textareaRef.current) {
        removeAnnotation(id);
        return;
      }

      const metrics = measureAnchorRow(textareaRef.current, latestVal, anchorOffset);
      if (!metrics) {
        removeAnnotation(id);
        return;
      }

      recentRoastsRef.current = [...recentRoastsRef.current, result.roast].slice(-3);

      setAnnotations((prev) => {
        const exists = prev.some((a) => a.id === id);
        if (!exists) return prev;

        const visible = prev.filter((a) => a.phase !== 'pending' && a.phase !== 'out');
        const toFadeEarly = new Set();

        for (const v of visible) {
          if (Math.abs(v.top - metrics.top) < OVERLAP_THRESHOLD_PX) {
            toFadeEarly.add(v.id);
          }
        }

        const remainingVisible = visible.filter((v) => !toFadeEarly.has(v.id));
        if (remainingVisible.length >= MAX_VISIBLE) {
          const overflowCount = remainingVisible.length - MAX_VISIBLE + 1;
          for (let i = 0; i < overflowCount; i += 1) {
            toFadeEarly.add(remainingVisible[i].id);
          }
        }

        toFadeEarly.forEach((fadeId) => {
          clearTimersFor(fadeId);
          addTimerFor(fadeId, () => removeAnnotation(fadeId), EARLY_OUT_MS);
        });

        return prev.map((a) => {
          if (a.id === id) {
            return {
              ...a,
              text: result.roast,
              phase: 'in',
              top: metrics.top,
            };
          }
          if (toFadeEarly.has(a.id)) {
            return { ...a, phase: 'out', outDurationMs: EARLY_OUT_MS };
          }
          return a;
        });
      });

      addTimerFor(
        id,
        () => {
          if (!mountedRef.current) return;
          setAnnotations((prev) =>
            prev.map((a) => (a.id === id && a.phase === 'in' ? { ...a, phase: 'hold' } : a))
          );
          addTimerFor(id, () => fadeOutAnnotation(id, FADE_OUT_MS), HOLD_MS);
        },
        FADE_IN_MS
      );
    },
    [textareaRef, addTimerFor, clearTimersFor, fadeOutAnnotation, removeAnnotation]
  );

  return {
    annotations,
    handleKeyDown,
    clearAnnotations,
  };
}
