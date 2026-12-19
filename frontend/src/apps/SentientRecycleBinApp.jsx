import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import './SentientRecycleBinApp.css';

const STORAGE_KEY = 'kaku_recycle_bin_files';

const SAMPLE_FILES = [
  {
    id: 'f-1',
    name: 'final_final_v7_REALLY_FINAL.doc',
    type: 'Document',
    sizeKb: 428,
    deletedAt: 'Today, 10:14 AM',
  },
  {
    id: 'f-2',
    name: 'suspicious_free_ram.exe',
    type: 'Application',
    sizeKb: 1840,
    deletedAt: 'Today, 09:42 AM',
  },
  {
    id: 'f-3',
    name: 'my_2026_resolutions.txt',
    type: 'Text File',
    sizeKb: 12,
    deletedAt: 'Yesterday, 11:58 PM',
  },
  {
    id: 'f-4',
    name: 'blurry_cat_photo_04.bmp',
    type: 'Bitmap Image',
    sizeKb: 960,
    deletedAt: 'Yesterday, 06:21 PM',
  },
  {
    id: 'f-5',
    name: 'meeting_notes_empty.txt',
    type: 'Text File',
    sizeKb: 2,
    deletedAt: 'Dec 17, 03:05 PM',
  },
  {
    id: 'f-6',
    name: 'homework_definitely_done.zip',
    type: 'Archive',
    sizeKb: 2560,
    deletedAt: 'Dec 15, 08:47 PM',
  },
];

const MESSAGES = {
  openingFull: 'STOP THROWING YOUR PROBLEMS AT ME.',
  openingEmpty: 'Ah, empty at last. I can finally judge you in peace.',
  select: "YOU DELETED THAT? INTERESTING CHOICE.",
  restoreOne: "I'M KEEPING THIS. Wait... fine, take it back.",
  restoreAll: 'I AM NOT YOUR STORAGE MANAGER.',
  deleteOne: 'Gone forever. Hope you did not need that.',
  escapeStart: "YOU REALLY THOUGHT I'D LET YOU EMPTY ME?",
  escapeDodge: [
    'TOO SLOW, HUMAN!',
    'MISSED ME!',
    'NICE TRY!',
    "YOU CAN'T DELETE WHAT YOU CAN'T CATCH!",
    'HAHA! TRY AGAIN!',
  ],
  exhausted: '*huff* *puff* ...Okay, okay! My lid hurts. Click me.',
  caught: 'Ugh, fine. You caught me. Happy now?',
  emptied: 'Well, I am completely empty inside. Just like you wanted.',
  refill: 'Oh great, more garbage. My favorite.',
};

const MASCOT_SIZE = 58;
const ESCAPE_DURATION_MS = 4500;
const PROXIMITY_RADIUS = 78;
const DODGE_COOLDOWN_MS = 160;

function loadFiles() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SAMPLE_FILES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SAMPLE_FILES;
  } catch {
    return SAMPLE_FILES;
  }
}

function formatSize(kb) {
  if (kb >= 1024) {
    return `${(kb / 1024).toFixed(2)} MB`;
  }
  return `${kb} KB`;
}

export function SentientRecycleBinApp() {
  const [files, setFiles] = useState(loadFiles);
  const [selectedIds, setSelectedIds] = useState([]);
  const [message, setMessage] = useState(() =>
    loadFiles().length > 0 ? MESSAGES.openingFull : MESSAGES.openingEmpty
  );
  const [msgKey, setMsgKey] = useState(0);

  const say = useCallback((text) => {
    setMessage(text);
    setMsgKey((k) => k + 1);
  }, []);

  // Escape-and-catch state
  // phase: 'idle' | 'escaping' | 'caught' | 'confirm-delete'
  const [phase, setPhase] = useState('idle');
  const [dodges, setDodges] = useState(0);
  const [isExhausted, setIsExhausted] = useState(false);
  const [mascotPos, setMascotPos] = useState({ x: 40, y: 56 });
  const [timeLeftSec, setTimeLeftSec] = useState(ESCAPE_DURATION_MS / 1000);

  const arenaRef = useRef(null);
  const lastDodgeAtRef = useRef(0);
  const tauntIndexRef = useRef(0);
  const hopTimerRef = useRef(null);
  const exhaustedTimerRef = useRef(null);
  const countdownTimerRef = useRef(null);
  const escapeEndAtRef = useRef(0);
  const mascotPosRef = useRef({ x: 40, y: 56 });

  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const iconSrc = `${normalizedBase}icons/sentient-recycle-bin.png`;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
    } catch {
      // Ignore storage errors
    }
  }, [files]);

  const totalSizeKb = useMemo(
    () => files.reduce((sum, file) => sum + file.sizeKb, 0),
    [files]
  );

  const validSelectedIds = useMemo(
    () => selectedIds.filter((id) => files.some((f) => f.id === id)),
    [selectedIds, files]
  );

  const clearEscapeTimers = useCallback(() => {
    window.clearTimeout(hopTimerRef.current);
    window.clearTimeout(exhaustedTimerRef.current);
    window.clearInterval(countdownTimerRef.current);
    hopTimerRef.current = null;
    exhaustedTimerRef.current = null;
    countdownTimerRef.current = null;
  }, []);

  useEffect(() => () => clearEscapeTimers(), [clearEscapeTimers]);

  const moveMascotSafely = useCallback((avoidX = null, avoidY = null) => {
    const arena = arenaRef.current;
    const width = arena ? arena.clientWidth : 340;
    const height = arena ? arena.clientHeight : 190;
    const pad = 10;
    const topPad = 32;
    const maxX = Math.max(pad, width - MASCOT_SIZE - pad);
    const maxY = Math.max(topPad, height - MASCOT_SIZE - pad);

    let best = null;
    let bestScore = -1;

    for (let i = 0; i < 12; i += 1) {
      const rx = pad + Math.random() * (maxX - pad);
      const ry = topPad + Math.random() * (maxY - topPad);
      const prev = mascotPosRef.current;
      const distFromPrev = Math.hypot(rx - prev.x, ry - prev.y);
      const distFromCursor =
        avoidX !== null && avoidY !== null
          ? Math.hypot(rx + MASCOT_SIZE / 2 - avoidX, ry + MASCOT_SIZE / 2 - avoidY)
          : 120;

      const score = distFromCursor * 1.4 + distFromPrev * 0.6;
      if (score > bestScore) {
        bestScore = score;
        best = { x: Math.round(rx), y: Math.round(ry) };
      }
    }

    if (best) {
      mascotPosRef.current = best;
      setMascotPos(best);
    }
  }, []);

  const triggerTaunt = useCallback(() => {
    const idx = tauntIndexRef.current % MESSAGES.escapeDodge.length;
    tauntIndexRef.current += 1;
    say(MESSAGES.escapeDodge[idx]);
  }, [say]);

  const startDodge = useCallback(
    (avoidX = null, avoidY = null, showTaunt = true) => {
      const now = Date.now();
      if (now - lastDodgeAtRef.current < DODGE_COOLDOWN_MS) return;
      lastDodgeAtRef.current = now;
      moveMascotSafely(avoidX, avoidY);
      setDodges((prev) => prev + 1);
      if (showTaunt) triggerTaunt();
    },
    [moveMascotSafely, triggerTaunt]
  );

  // Run autonomous unpredictable hops + 4.5s exhaustion timer while escaping
  useEffect(() => {
    if (phase !== 'escaping' || isExhausted) return undefined;

    escapeEndAtRef.current = Date.now() + ESCAPE_DURATION_MS;

    const scheduleNextHop = () => {
      const pause = 380 + Math.random() * 440;
      hopTimerRef.current = window.setTimeout(() => {
        if (Date.now() < escapeEndAtRef.current) {
          moveMascotSafely();
          scheduleNextHop();
        }
      }, pause);
    };

    scheduleNextHop();

    countdownTimerRef.current = window.setInterval(() => {
      const remaining = Math.max(0, escapeEndAtRef.current - Date.now());
      setTimeLeftSec(Number((remaining / 1000).toFixed(1)));
    }, 120);

    exhaustedTimerRef.current = window.setTimeout(() => {
      clearEscapeTimers();
      setIsExhausted(true);
      setTimeLeftSec(0);
      say(MESSAGES.exhausted);
    }, ESCAPE_DURATION_MS);

    return () => clearEscapeTimers();
  }, [phase, isExhausted, moveMascotSafely, clearEscapeTimers, say]);

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const exists = prev.includes(id);
      if (!exists && prev.length === 0) {
        say(MESSAGES.select);
      }
      return exists ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  const handleRestoreSelected = () => {
    if (validSelectedIds.length === 0) return;
    setFiles((prev) => prev.filter((f) => !validSelectedIds.includes(f.id)));
    setSelectedIds([]);
    say(MESSAGES.restoreOne);
  };

  const handleRestoreAll = () => {
    if (files.length === 0) return;
    setFiles([]);
    setSelectedIds([]);
    setPhase('idle');
    say(MESSAGES.restoreAll);
  };

  const handleDeleteSelectedClick = () => {
    if (validSelectedIds.length === 0) return;
    setPhase('confirm-delete');
  };

  const confirmDeleteSelected = () => {
    setFiles((prev) => prev.filter((f) => !validSelectedIds.includes(f.id)));
    setSelectedIds([]);
    setPhase('idle');
    say(MESSAGES.deleteOne);
  };

  const handleEmptyClick = () => {
    if (files.length === 0) return;
    clearEscapeTimers();
    lastDodgeAtRef.current = 0;
    setDodges(0);
    setIsExhausted(false);
    setTimeLeftSec(ESCAPE_DURATION_MS / 1000);
    setPhase('escaping');
    say(MESSAGES.escapeStart);
    requestAnimationFrame(() => moveMascotSafely());
  };

  const handleArenaMouseMove = (e) => {
    if (phase !== 'escaping' || isExhausted) return;
    const arena = arenaRef.current;
    if (!arena) return;
    const rect = arena.getBoundingClientRect();
    const cursorX = e.clientX - rect.left;
    const cursorY = e.clientY - rect.top;
    const cx = mascotPosRef.current.x + MASCOT_SIZE / 2;
    const cy = mascotPosRef.current.y + MASCOT_SIZE / 2;

    if (Math.hypot(cursorX - cx, cursorY - cy) <= PROXIMITY_RADIUS) {
      startDodge(cursorX, cursorY, true);
    }
  };

  const handleMascotHover = (e) => {
    if (phase !== 'escaping' || isExhausted) return;
    const arena = arenaRef.current;
    if (!arena) {
      startDodge(null, null, true);
      return;
    }
    const rect = arena.getBoundingClientRect();
    startDodge(e.clientX - rect.left, e.clientY - rect.top, true);
  };

  const handleMascotCatch = (e) => {
    e.stopPropagation();
    if (phase !== 'escaping') return;
    clearEscapeTimers();
    setIsExhausted(false);
    setPhase('caught');
    say(MESSAGES.caught);
  };

  const confirmEmptyBin = () => {
    clearEscapeTimers();
    setFiles([]);
    setSelectedIds([]);
    setPhase('idle');
    setDodges(0);
    setIsExhausted(false);
    say(MESSAGES.emptied);
  };

  const cancelAction = () => {
    clearEscapeTimers();
    setPhase('idle');
    setDodges(0);
    setIsExhausted(false);
  };

  const handleRefillSample = () => {
    setFiles(SAMPLE_FILES);
    setSelectedIds([]);
    setPhase('idle');
    say(MESSAGES.refill);
  };

  const isEscaping = phase === 'escaping';

  return (
    <div className="recycle-bin" aria-label="Sentient Recycle Bin">
      {/* Header with mascot & personality message */}
      <div className="rbin-header">
        <img
          src={iconSrc}
          alt=""
          className="rbin-header-icon"
          draggable="false"
        />
        <div
          key={msgKey}
          className={`rbin-mood ${isEscaping && !isExhausted ? 'rbin-mood--dramatic' : ''}`}
          role="status"
          aria-live="polite"
        >
          {message}
        </div>
      </div>

      {/* Action toolbar */}
      <div className="rbin-toolbar" role="toolbar" aria-label="Recycle Bin actions">
        <button
          type="button"
          className="retro-button rbin-btn"
          onClick={handleRestoreSelected}
          disabled={validSelectedIds.length === 0 || isEscaping}
        >
          Restore
        </button>
        <button
          type="button"
          className="retro-button rbin-btn"
          onClick={handleRestoreAll}
          disabled={files.length === 0 || isEscaping}
        >
          Restore All
        </button>
        <button
          type="button"
          className="retro-button rbin-btn"
          onClick={handleDeleteSelectedClick}
          disabled={validSelectedIds.length === 0 || isEscaping}
        >
          Delete
        </button>
        <button
          type="button"
          className="retro-button rbin-btn rbin-btn--danger"
          onClick={handleEmptyClick}
          disabled={files.length === 0 || isEscaping}
        >
          Empty Bin
        </button>
      </div>

      {/* Inline confirmation banners */}
      {phase === 'confirm-delete' ? (
        <div className="rbin-banner" role="alert">
          <span>
            Permanently delete {validSelectedIds.length}{' '}
            {validSelectedIds.length === 1 ? 'item' : 'items'}? (Simulated)
          </span>
          <div className="rbin-banner-actions">
            <button
              type="button"
              className="retro-button rbin-btn rbin-btn--danger"
              onClick={confirmDeleteSelected}
            >
              Delete Forever
            </button>
            <button type="button" className="retro-button rbin-btn" onClick={cancelAction}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      {phase === 'caught' ? (
        <div className="rbin-banner" role="alert">
          <span>
            You caught me! Empty all {files.length}{' '}
            {files.length === 1 ? 'item' : 'items'}?
          </span>
          <div className="rbin-banner-actions">
            <button
              type="button"
              className="retro-button rbin-btn rbin-btn--danger"
              onClick={confirmEmptyBin}
            >
              Confirm Empty
            </button>
            <button type="button" className="retro-button rbin-btn" onClick={cancelAction}>
              Mercy
            </button>
          </div>
        </div>
      ) : null}

      {/* Main area: escape arena when dodging, otherwise file list */}
      {isEscaping ? (
        <div
          ref={arenaRef}
          className={`rbin-arena bevel-sunken ${isExhausted ? 'is-exhausted' : ''}`}
          onMouseMove={handleArenaMouseMove}
          aria-label="Catch the Recycle Bin"
        >
          <div className="rbin-arena-hint">
            {isExhausted
              ? 'Exhausted! Click the Recycle Bin to catch it.'
              : `Chase & catch it! ${timeLeftSec.toFixed(1)}s left · ${dodges} dodges`}
          </div>
          <button
            type="button"
            className={`rbin-fugitive ${isExhausted ? 'is-tired' : ''}`}
            style={{
              left: `${mascotPos.x}px`,
              top: `${mascotPos.y}px`,
              width: `${MASCOT_SIZE}px`,
              height: `${MASCOT_SIZE}px`,
            }}
            onMouseEnter={handleMascotHover}
            onClick={handleMascotCatch}
            aria-label="Catch the Sentient Recycle Bin"
            title={isExhausted ? 'Click to catch!' : 'Try to click me!'}
          >
            <img src={iconSrc} alt="" className="rbin-fugitive-img" draggable="false" />
          </button>
          <button
            type="button"
            className="retro-button rbin-btn rbin-arena-cancel"
            onClick={cancelAction}
          >
            Cancel
          </button>
        </div>
      ) : files.length === 0 ? (
        <div className="rbin-empty bevel-sunken">
          <img src={iconSrc} alt="" className="rbin-empty-img" draggable="false" />
          <p className="rbin-empty-title">The Recycle Bin is empty.</p>
          <p className="rbin-empty-sub">I feel lighter already. Do not ruin it.</p>
          <button
            type="button"
            className="retro-button rbin-btn"
            onClick={handleRefillSample}
          >
            Restore Sample Trash
          </button>
        </div>
      ) : (
        <div className="rbin-list bevel-sunken" role="region" aria-label="Deleted files">
          <div className="rbin-list-header">
            <span className="rbin-col-check" aria-hidden="true" />
            <span className="rbin-col-name">Name</span>
            <span className="rbin-col-type">Type</span>
            <span className="rbin-col-size">Size</span>
            <span className="rbin-col-date">Deleted</span>
          </div>
          <div className="rbin-list-body">
            {files.map((file) => {
              const isSelected = validSelectedIds.includes(file.id);
              return (
                <div
                  key={file.id}
                  className={`rbin-row ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => toggleSelect(file.id)}
                >
                  <span className="rbin-col-check">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(file.id)}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`Select ${file.name}`}
                    />
                  </span>
                  <span className="rbin-col-name" title={file.name}>
                    {file.name}
                  </span>
                  <span className="rbin-col-type">{file.type}</span>
                  <span className="rbin-col-size">{formatSize(file.sizeKb)}</span>
                  <span className="rbin-col-date">{file.deletedAt}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Status bar */}
      <div className="rbin-statusbar bevel-sunken">
        <span>
          {files.length} {files.length === 1 ? 'object' : 'objects'}
        </span>
        <span>Total: {formatSize(totalSizeKb)}</span>
        <span className="rbin-status-right">
          {validSelectedIds.length > 0
            ? `${validSelectedIds.length} selected`
            : 'Simulated bin'}
        </span>
      </div>
    </div>
  );
}
