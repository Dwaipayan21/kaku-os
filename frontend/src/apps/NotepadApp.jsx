import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useRoastAnnotations } from './useRoastAnnotations';
import { RoastLayer } from './RoastLayer';
import './NotepadApp.css';

const STORAGE_TEXT_KEY = 'kaku_notepad_content';
const STORAGE_NAME_KEY = 'kaku_notepad_filename';

const KEYWORD_RULES = [
  {
    id: 'exam-tomorrow',
    patterns: ['exam tomorrow', 'test tomorrow', 'quiz tomorrow'],
    mood: 'shocked',
    lines: [
      "AND YOU'RE WRITING THIS NOW? ABSOLUTE CINEMA.",
      'The syllabus called. It said goodbye.',
      'Coffee cannot save you now, legend.',
    ],
  },
  {
    id: 'assignment',
    patterns: ['assignment', 'homework', 'submission'],
    mood: 'sigh',
    lines: [
      'Ah yes. Academic plagiarism season.',
      'Is this your work or a group project with one contributor?',
      'Due at 11:59 PM. Started at 11:42 PM. Classic.',
    ],
  },
  {
    id: 'attendance',
    patterns: ['attendance', 'bunk', 'absent'],
    mood: 'sigh',
    lines: [
      '75% required. 12% motivation detected.',
      'Your professor knows your face only from the attendance sheet.',
      'Medical certificate generator not included in KAKU OS.',
    ],
  },
  {
    id: 'study',
    patterns: ['study', 'syllabus', 'revision', 'viva'],
    mood: 'tired',
    lines: [
      "I've heard this promise before.",
      'Should I open a motivational video for you?',
      'Step 1: open notes. Step 2: open Instagram. We know the drill.',
    ],
  },
  {
    id: 'i-love-you',
    patterns: ['i love you', 'love you'],
    mood: 'shocked',
    lines: [
      'Should I save this or send it? Asking for absolutely no reason.',
      'Finally, some content worth reading.',
      'Do not press Save unless you mean it.',
    ],
  },
  {
    id: 'crush',
    patterns: ['crush', 'situationship', 'texted back'],
    mood: 'shocked',
    lines: [
      'OOOOH. SHOULD I GIVE YOU SOME PRIVACY?',
      'Do I need to save this as a confession?',
      'Bold of you to type this on a projector.',
    ],
  },
  {
    id: 'breakup',
    patterns: ['breakup', 'break up', 'ghosted', 'blocked me'],
    mood: 'sigh',
    lines: [
      'Should I delete this or recommend a therapist? Kidding. Mostly.',
      'My deepest condolences. Now drink some water.',
      'Plot twist: you deserve better Wi-Fi anyway.',
    ],
  },
  {
    id: 'salary',
    patterns: ['salary', 'ctc', 'package', 'paycheck'],
    mood: 'sigh',
    lines: [
      "First get the job. Let's not get ahead of ourselves.",
      'Your bank account is typing...',
      'Tax season sends its regards.',
    ],
  },
  {
    id: 'rich',
    patterns: ['rich', 'millionaire', 'billionaire', 'startup'],
    mood: 'shocked',
    lines: [
      'Your imagination has a premium subscription.',
      'I hope this document is fictional.',
      'Great pitch. Investors are leaving the meeting.',
    ],
  },
];

const MESSAGES = {
  openingBlank: [
    'Another document? I JUST RECOVERED.',
    'A blank page. The horror begins.',
  ],
  openingRestored: [
    'Oh, you came back for your precious words.',
    'Welcome back to the scene of the crime.',
  ],
  staringBlank: [
    "You've been staring at this blank page for 10 minutes.",
    'Writer’s block or just scrolling reels?',
  ],
  firstWrite: [
    'Finally! Someone wrote something.',
    'Words detected. Miracle in progress.',
  ],
  paragraph: [
    'You call THAT a paragraph?',
    'Spellcheck is crying softly in the corner.',
  ],
  heavyTyping: [
    "That's a lot of typing. My fingers hurt.",
    'Are you writing a novel or an excuse email?',
  ],
  saveReminder: [
    "Please save your work. I don't trust you.",
    'One power cut and this masterpiece is folklore.',
  ],
  saved: [
    'Finally! Something productive happened today.',
    'Saved. Unlike your last relationship.',
    'Your document is safe. Your secrets? Debatable.',
  ],
  openedFile: [
    'Another file to carry around. Great.',
    'File opened. Judging your folder names silently.',
  ],
  newDoc: [
    'Fresh start. I give it five minutes.',
    'New file. Same chaotic energy.',
  ],
  cleared: [
    'MY ENTIRE EXISTENCE. GONE. JUST LIKE THAT.',
    'You could have at least said goodbye.',
    'I was emotionally attached to paragraph three.',
  ],
  therapist: [
    'I am a text editor, not your therapist.',
    'This feels less like notes and more like evidence.',
  ],
};

const KEYWORD_DEBOUNCE_MS = 500;
const KEYWORD_COOLDOWN_MS = 6000;

function pickNotepadLine(pool, recentRef) {
  if (!Array.isArray(pool)) return pool;
  if (pool.length === 1) return pool[0];
  const recent = recentRef.current;
  const candidates = pool.filter((line) => !recent.includes(line));
  const source = candidates.length > 0 ? candidates : pool;
  const line = source[Math.floor(Math.random() * source.length)];
  recentRef.current = [...recent.slice(-5), line];
  return line;
}

function loadInitialText() {
  try {
    return localStorage.getItem(STORAGE_TEXT_KEY) ?? '';
  } catch {
    return '';
  }
}

function loadInitialFilename() {
  try {
    return localStorage.getItem(STORAGE_NAME_KEY) || 'untitled.txt';
  } catch {
    return 'untitled.txt';
  }
}

function ensureTxtExtension(name) {
  const trimmed = (name || '').trim() || 'untitled.txt';
  return trimmed.toLowerCase().endsWith('.txt') ? trimmed : `${trimmed}.txt`;
}

export function NotepadApp({ setTitle }) {
  const [text, setText] = useState(loadInitialText);
  const [filename, setFilename] = useState(loadInitialFilename);
  const [isDirty, setIsDirty] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null); // 'clear' | 'new' | null
  const [message, setMessage] = useState(() =>
    loadInitialText().length > 0
      ? MESSAGES.openingRestored[0]
      : MESSAGES.openingBlank[0]
  );
  const [mood, setMood] = useState('tired');
  const [msgKey, setMsgKey] = useState(0);

  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);
  const recentRef = useRef([
    loadInitialText().length > 0
      ? MESSAGES.openingRestored[0]
      : MESSAGES.openingBlank[0],
  ]);
  const milestoneRef = useRef(0);
  const hasTypedRef = useRef(text.length > 0);
  const debounceRef = useRef(null);
  const lastRuleAtRef = useRef(0);
  const seenRulesRef = useRef(new Set());

  const speak = useCallback((pool, nextMood = 'tired') => {
    setMessage(pickNotepadLine(pool, recentRef));
    setMood(nextMood);
    setMsgKey((k) => k + 1);
  }, []);

  const {
    annotations,
    handleKeyDown: handleRoastKeyDown,
    clearAnnotations,
  } = useRoastAnnotations({ textareaRef, value: text });

  const stats = useMemo(() => {
    const chars = text.length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const lines = chars === 0 ? 1 : text.split('\n').length;
    return { chars, words, lines };
  }, [text]);

  // Keep window title synced with filename & dirty marker
  useEffect(() => {
    const prefix = isDirty ? '*' : '';
    setTitle(`${prefix}${filename} - Notepad`);
  }, [filename, isDirty, setTitle]);

  // Automatic localStorage persistence
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TEXT_KEY, text);
      localStorage.setItem(STORAGE_NAME_KEY, filename);
    } catch {
      // Ignore storage errors (private browsing / quota)
    }
  }, [text, filename]);

  // Clean up debounce timer on unmount
  useEffect(() => () => window.clearTimeout(debounceRef.current), []);

  // Occasional idle complaint when staring at a blank page
  useEffect(() => {
    if (text.length > 0) return undefined;
    const timer = setTimeout(() => {
      speak(MESSAGES.staringBlank, 'tired');
    }, 20000);
    return () => clearTimeout(timer);
  }, [text, speak]);

  // Occasional reminder to save when document is unsaved
  useEffect(() => {
    if (!isDirty) return undefined;
    const timer = setTimeout(() => {
      speak(MESSAGES.saveReminder, 'sigh');
    }, 35000);
    return () => clearTimeout(timer);
  }, [isDirty, speak]);

  const checkKeywordReaction = useCallback(
    (content) => {
      const lower = content.toLowerCase();
      const now = Date.now();
      if (now - lastRuleAtRef.current < KEYWORD_COOLDOWN_MS) return false;

      for (const rule of KEYWORD_RULES) {
        if (seenRulesRef.current.has(rule.id)) continue;
        if (rule.patterns.some((phrase) => lower.includes(phrase))) {
          seenRulesRef.current.add(rule.id);
          lastRuleAtRef.current = now;
          speak(rule.lines, rule.mood);
          return true;
        }
      }
      return false;
    },
    [speak]
  );

  const handleChange = (e) => {
    const next = e.target.value;
    setText(next);
    setIsDirty(true);
    setConfirmAction(null);

    const nextWords = next.trim() ? next.trim().split(/\s+/).length : 0;

    // Debounced local keyword detection (never fires on every keystroke)
    window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => {
      const reacted = checkKeywordReaction(next);
      if (reacted) return;

      if (!hasTypedRef.current && next.trim().length > 0) {
        hasTypedRef.current = true;
        speak(MESSAGES.firstWrite, 'relieved');
      } else if (nextWords >= 12 && milestoneRef.current < 1) {
        milestoneRef.current = 1;
        speak(MESSAGES.paragraph, 'sigh');
      } else if (nextWords >= 40 && milestoneRef.current < 2) {
        milestoneRef.current = 2;
        speak(MESSAGES.heavyTyping, 'tired');
      } else if (nextWords >= 80 && milestoneRef.current < 3) {
        milestoneRef.current = 3;
        speak(MESSAGES.therapist, 'sigh');
      }
    }, KEYWORD_DEBOUNCE_MS);
  };

  const performNew = () => {
    clearAnnotations();
    setText('');
    setFilename('untitled.txt');
    setIsDirty(false);
    setConfirmAction(null);
    hasTypedRef.current = false;
    milestoneRef.current = 0;
    seenRulesRef.current.clear();
    speak(MESSAGES.newDoc, 'tired');
  };

  const handleNewClick = () => {
    if (text.length > 0) {
      setConfirmAction('new');
      return;
    }
    performNew();
  };

  const handleOpenClick = () => {
    setConfirmAction(null);
    fileInputRef.current?.click();
  };

  const handleFileSelected = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      clearAnnotations();
      setText(content);
      setFilename(ensureTxtExtension(file.name));
      setIsDirty(false);
      hasTypedRef.current = content.trim().length > 0;
      milestoneRef.current = 0;
      seenRulesRef.current.clear();
      speak(MESSAGES.openedFile, 'sigh');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSave = () => {
    const safeName = ensureTxtExtension(filename);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = safeName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setFilename(safeName);
    setIsDirty(false);
    setConfirmAction(null);
    speak(MESSAGES.saved, 'relieved');
  };

  const handleClearClick = () => {
    if (text.length === 0) return;
    setConfirmAction('clear');
  };

  const confirmClear = () => {
    clearAnnotations();
    setText('');
    setIsDirty(true);
    setConfirmAction(null);
    hasTypedRef.current = false;
    milestoneRef.current = 0;
    seenRulesRef.current.clear();
    speak(MESSAGES.cleared, 'sigh');
  };

  const moodFace =
    mood === 'shocked'
      ? 'O_O'
      : mood === 'relieved'
        ? '._.'
        : mood === 'sigh'
          ? '>_<'
          : '-.-';

  return (
    <div className="notepad-app" aria-label="Notepad">
      {/* Toolbar */}
      <div className="notepad-toolbar" role="toolbar" aria-label="Notepad actions">
        <button type="button" className="retro-button notepad-btn" onClick={handleNewClick}>
          New
        </button>
        <button type="button" className="retro-button notepad-btn" onClick={handleOpenClick}>
          Open
        </button>
        <button type="button" className="retro-button notepad-btn" onClick={handleSave}>
          Save
        </button>
        <button
          type="button"
          className="retro-button notepad-btn"
          onClick={handleClearClick}
          disabled={text.length === 0}
        >
          Clear
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,text/plain"
          className="notepad-file-input"
          onChange={handleFileSelected}
          aria-hidden="true"
          tabIndex={-1}
        />
      </div>

      {/* Nosy friend mood bar */}
      <div
        key={msgKey}
        className={`notepad-mood notepad-mood--${mood}`}
        role="status"
        aria-live="polite"
      >
        <span className="notepad-face" aria-hidden="true">
          {moodFace}
        </span>
        <span className="notepad-msg">{message}</span>
      </div>

      {/* Inline confirmation banner */}
      {confirmAction ? (
        <div className="notepad-confirm" role="alert">
          <span>
            {confirmAction === 'new'
              ? 'Discard current text and start a new document?'
              : 'Clear everything in this document?'}
          </span>
          <div className="notepad-confirm-actions">
            <button
              type="button"
              className="retro-button notepad-btn notepad-btn--danger"
              onClick={confirmAction === 'new' ? performNew : confirmClear}
            >
              {confirmAction === 'new' ? 'Discard & New' : 'Yes, Clear'}
            </button>
            <button
              type="button"
              className="retro-button notepad-btn"
              onClick={() => setConfirmAction(null)}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      {/* Paper editing area */}
      <div className="notepad-editor-wrap">
        <textarea
          ref={textareaRef}
          className="notepad-editor bevel-sunken"
          value={text}
          onChange={handleChange}
          onKeyDown={handleRoastKeyDown}
          placeholder="Start typing... I guess."
          spellCheck="false"
          aria-label="Notepad text editor"
        />
        <RoastLayer annotations={annotations} />
      </div>

      {/* Status bar */}
      <div className="notepad-statusbar bevel-sunken">
        <span>Words: {stats.words}</span>
        <span>Chars: {stats.chars}</span>
        <span>Lines: {stats.lines}</span>
        <span className="notepad-saved-state">
          {isDirty ? 'Unsaved' : 'Saved locally'}
        </span>
      </div>
    </div>
  );
}
