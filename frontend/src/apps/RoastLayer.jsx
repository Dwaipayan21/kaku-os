import './RoastLayer.css';

export function RoastLayer({ annotations }) {
  const visible = annotations.filter((a) => a.phase !== 'pending' && a.text);

  return (
    <div className="notepad-roast-layer" aria-hidden="true">
      {visible.map((ann) => (
        <div
          key={ann.id}
          className={`notepad-roast-note notepad-roast-note--${ann.phase}`}
          style={{
            top: `${Math.round(ann.top)}px`,
            ...(ann.phase === 'out' && ann.outDurationMs
              ? { transitionDuration: `${ann.outDurationMs}ms` }
              : {}),
          }}
        >
          {ann.text}
        </div>
      ))}
    </div>
  );
}
