const CLIENT_TIMEOUT_MS = 8000;

/**
 * Sends a single completed notepad line to /api/roast.
 * Never throws; returns { roast, retryAfterMs, rateLimited, failed }.
 */
export async function requestRoast({ text, recent = [], signal }) {
  const timeoutController = new AbortController();
  const timer = setTimeout(() => timeoutController.abort(), CLIENT_TIMEOUT_MS);

  const onAbort = () => timeoutController.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timer);
      return { roast: null, aborted: true };
    }
    signal.addEventListener('abort', onAbort, { once: true });
  }

  try {
    const response = await fetch('/api/roast', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, recent }),
      signal: timeoutController.signal,
    });

    if (response.status === 429) {
      const retryHeader = response.headers.get('Retry-After');
      const retrySec = retryHeader ? Number.parseInt(retryHeader, 10) : NaN;
      const retryAfterMs = Number.isFinite(retrySec) && retrySec > 0 ? retrySec * 1000 : 20000;
      return { roast: null, rateLimited: true, retryAfterMs };
    }

    if (!response.ok) {
      return { roast: null, failed: true };
    }

    const data = await response.json();
    const roast = typeof data?.roast === 'string' && data.roast.trim() ? data.roast.trim() : null;
    return { roast };
  } catch (err) {
    if (err?.name === 'AbortError') {
      return { roast: null, aborted: true };
    }
    return { roast: null, failed: true };
  } finally {
    clearTimeout(timer);
    if (signal) {
      signal.removeEventListener('abort', onAbort);
    }
  }
}
