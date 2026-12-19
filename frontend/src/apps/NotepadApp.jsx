import { useState, useEffect, useRef, useMemo } from 'react';
import { useRoastAnnotations } from './useRoastAnnotations';
import { RoastLayer } from './RoastLayer';
import './NotepadApp.css';

const STORAGE_TEXT_KEY = 'kaku_notepad_content';
const STORAGE_NAME_KEY = 'kaku_notepad_filename';

const MESSAGES = {
  openingBlank: 'Another document? I JUST RECOVERED.',
  openingRestored: 'Oh, you came back for your precious words.',
  staringBlank: "You've been staring at this blank page for 10 minutes.",
  firstWrite: 'Finally! Someone wrote something.',
  paragraph: 'You call THAT a paragraph?',
  heavyTyping: "That's a lot of typing. My fingers hurt.",
  saveReminder: "Please save your work. I don't trust you.",
  saved: 'Saved. Miracle of the century.',
  openedFile: 'Another file to carry around. Great.',
  newDoc: 'Fresh start. I give it five minutes.',
  cleared: 'Poof. Gone. Hope you meant that.',
  therapist: 'I am a text editor, not your therapist.',
};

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
    loadInitialText().length > 0 ? MESSAGES.openingRestored : MESSAGES.openingBlank
  );
  const [mood, setMood] = useState('tired');

  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);
  const milestoneRef = useRef(0);
  const hasTypedRef = useRef(text.length > 0);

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

  // Occasional idle complaint when staring at a blank page
  useEffect(() => {
    if (text.length > 0) return undefined;
    const timer = setTimeout(() => {
      setMessage(MESSAGES.staringBlank);
      setMood('tired');
    }, 20000);
    return () => clearTimeout(timer);
  }, [text]);

  // Occasional reminder to save when document is unsaved
  useEffect(() => {
    if (!isDirty) return undefined;
    const timer = setTimeout(() => {
      setMessage(MESSAGES.saveReminder);
      setMood('sigh');
    }, 35000);
    return () => clearTimeout(timer);
  }, [isDirty]);

  const handleChange = (e) => {
    const next = e.target.value;
    setText(next);
    setIsDirty(true);
    setConfirmAction(null);

    const nextWords = next.trim() ? next.trim().split(/\s+/).length : 0;

    if (!hasTypedRef.current && next.trim().length > 0) {
      hasTypedRef.current = true;
      setMessage(MESSAGES.firstWrite);
      setMood('relieved');
      return;
    }

    if (nextWords >= 12 && milestoneRef.current < 1) {
      milestoneRef.current = 1;
      setMessage(MESSAGES.paragraph);
      setMood('sigh');
    } else if (nextWords >= 40 && milestoneRef.current < 2) {
      milestoneRef.current = 2;
      setMessage(MESSAGES.heavyTyping);
      setMood('tired');
    } else if (nextWords >= 80 && milestoneRef.current < 3) {
      milestoneRef.current = 3;
      setMessage(MESSAGES.therapist);
      setMood('sigh');
    }
  };

  const performNew = () => {
    clearAnnotations();
    setText('');
    setFilename('untitled.txt');
    setIsDirty(false);
    setConfirmAction(null);
    hasTypedRef.current = false;
    milestoneRef.current = 0;
    setMessage(MESSAGES.newDoc);
    setMood('tired');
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
      setMessage(MESSAGES.openedFile);
      setMood('sigh');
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
    setMessage(MESSAGES.saved);
    setMood('relieved');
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
    setMessage(MESSAGES.cleared);
    setMood('sigh');
  };

  const moodFace = mood === 'relieved' ? '._. ' : mood === 'sigh' ? '>_<' : '-.-';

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

      {/* Exhausted mood bar */}
      <div className="notepad-mood" role="status" aria-live="polite">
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
