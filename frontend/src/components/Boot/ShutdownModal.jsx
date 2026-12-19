import { useState, useEffect } from 'react';
import './Shutdown.css';

const TOTAL_BLOCKS = 12;

export function ShutdownLoading({ onComplete }) {
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => (prev < TOTAL_BLOCKS ? prev + 1 : prev));
    }, 130);

    const timer = setTimeout(() => {
      onComplete();
    }, 1700);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [onComplete]);

  return (
    <div className="shutdown-loading" role="status" aria-label="Shutting down KAKU OS">
      <p className="shutdown-loading-text">SHUTTING DOWN KAKU OS...</p>
      <div className="shutdown-progress-track" aria-hidden="true">
        {Array.from({ length: TOTAL_BLOCKS }).map((_, idx) => (
          <div
            key={idx}
            className="shutdown-progress-block"
            style={{ visibility: idx < progress ? 'visible' : 'hidden' }}
          />
        ))}
      </div>
    </div>
  );
}

export function ShutdownScreen() {
  return <div className="shutdown-screen" aria-label="System powered off" />;
}
