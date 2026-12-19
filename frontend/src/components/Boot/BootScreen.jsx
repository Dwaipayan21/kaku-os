import { useState, useEffect, useCallback } from 'react';
import './Boot.css';

const BOOT_LINES = [
  'RETROOS BIOS v0.1 (C) 1995 KAKU SYSTEMS',
  'CHECKING MEMORY... 640K CONVENTIONAL + 15360K EXTENDED OK',
  'INITIALIZING DISPLAY ADAPTER... VGA 640x480x16',
  'MOUNTING DRIVES... A: [FLOPPY]  C: [RETRO_HD]',
  'LOADING DESKTOP SHELL...',
];

const TOTAL_BLOCKS = 16;

export function BootScreen({ onComplete }) {
  const [visibleLines, setVisibleLines] = useState(1);
  const [progress, setProgress] = useState(2);

  const finishBoot = useCallback(() => {
    if (localStorage.getItem('retroos_skip_boot') === null) {
      localStorage.setItem('retroos_skip_boot', 'false');
    }
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    const lineTimers = BOOT_LINES.slice(1).map((_, idx) =>
      setTimeout(() => {
        setVisibleLines(idx + 2);
      }, (idx + 1) * 460)
    );

    const progressTimer = setInterval(() => {
      setProgress((prev) => (prev < TOTAL_BLOCKS ? prev + 1 : prev));
    }, 170);

    const doneTimer = setTimeout(() => {
      finishBoot();
    }, 2800);

    return () => {
      lineTimers.forEach(clearTimeout);
      clearInterval(progressTimer);
      clearTimeout(doneTimer);
    };
  }, [finishBoot]);

  useEffect(() => {
    const handleSkip = () => finishBoot();
    window.addEventListener('keydown', handleSkip);
    window.addEventListener('mousedown', handleSkip);
    return () => {
      window.removeEventListener('keydown', handleSkip);
      window.removeEventListener('mousedown', handleSkip);
    };
  }, [finishBoot]);

  return (
    <div className="boot-screen" role="status" aria-label="Booting RetroOS">
      <div>
        <div className="boot-header">
          <h1 className="boot-logo">RETROOS</h1>
          <div className="boot-sub">SYSTEM STARTUP SEQUENCE</div>
        </div>

        <div className="boot-log">
          {BOOT_LINES.slice(0, visibleLines).map((line, i) => (
            <div key={line} className="boot-line">
              {line}
              {i === visibleLines - 1 ? <span className="boot-cursor" /> : null}
            </div>
          ))}
        </div>
      </div>

      <div className="boot-footer">
        <div className="boot-progress-track" aria-hidden="true">
          {Array.from({ length: TOTAL_BLOCKS }).map((_, idx) => (
            <div
              key={idx}
              className="boot-progress-block"
              style={{ visibility: idx < progress ? 'visible' : 'hidden' }}
            />
          ))}
        </div>
        <div className="boot-hint">Press any key or click to skip...</div>
      </div>
    </div>
  );
}
