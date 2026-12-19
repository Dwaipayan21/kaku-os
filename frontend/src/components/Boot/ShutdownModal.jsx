import { useEffect } from 'react';
import './Shutdown.css';

export function ShutdownDialog({ onConfirm, onCancel }) {
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onCancel]);

  return (
    <div className="shutdown-backdrop" role="dialog" aria-modal="true" aria-labelledby="shutdown-title">
      <div className="shutdown-dialog retro-window">
        <div className="shutdown-titlebar">
          <span id="shutdown-title">Shut Down RetroOS</span>
        </div>
        <div className="shutdown-body">
          <div>Are you sure you want to shut down your computer?</div>
          <div className="shutdown-actions">
            <button type="button" className="retro-button" onClick={onCancel}>
              Cancel
            </button>
            <button type="button" className="retro-button" onClick={onConfirm}>
              Shut Down
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ShutdownScreen({ onRestart }) {
  return (
    <div className="shutdown-screen" role="status">
      <p className="shutdown-screen-msg">
        It is now safe to turn off your computer.
      </p>
      <button type="button" className="retro-button" onClick={onRestart}>
        Restart
      </button>
    </div>
  );
}
