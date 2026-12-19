import { useLayoutEffect, useRef } from 'react';
import { dismissAlert, setPopupBounds, useVirusState } from './virusWorld';
import './Virus.css';

export function VirusAlert() {
  const { alert } = useVirusState();
  const dialogRef = useRef(null);

  useLayoutEffect(() => {
    if (!alert) return undefined;

    const updateBounds = () => {
      const rect = dialogRef.current?.getBoundingClientRect();
      if (!rect) return;
      setPopupBounds({
        left: rect.left,
        right: rect.right,
        top: rect.top,
        height: rect.height,
      });
    };

    updateBounds();
    window.addEventListener('resize', updateBounds);
    return () => window.removeEventListener('resize', updateBounds);
  }, [alert]);

  if (!alert) return null;

  return (
    <div className="virus-alert-backdrop">
      <section
        ref={dialogRef}
        className="virus-alert-dialog"
        role="alertdialog"
        aria-labelledby="virus-alert-title"
        aria-describedby="virus-alert-message"
      >
        <h2 id="virus-alert-title" className="virus-alert-title">SYSTEM WARNING</h2>
        <div className="virus-alert-body">
          <span className="virus-alert-icon" aria-hidden="true">!</span>
          <p id="virus-alert-message">
            VIRUS DETECTED! TROJAN.PIX.CREEP was found in C:\SYSTEM. Your computer is no longer safe.
          </p>
        </div>
        <div className="virus-alert-actions">
          <button type="button" className="virus-alert-ok" onClick={dismissAlert}>
            OK
          </button>
        </div>
      </section>
    </div>
  );
}
