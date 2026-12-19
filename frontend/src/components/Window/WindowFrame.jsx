import { PixelIcon } from '../icons/PixelIcons';
import './Window.css';

export function WindowFrame({
  title,
  icon,
  isActive,
  isMaximized,
  onMinimize,
  onToggleMaximize,
  onClose,
  menuBarSlot,
  statusBar,
  children,
}) {
  return (
    <div className="window-frame retro-window">
      <div
        className={`window-titlebar ${isActive ? 'is-active' : 'is-inactive'}`}
        onDoubleClick={onToggleMaximize}
      >
        <div className="window-title-left">
          <span className="window-title-icon">
            <PixelIcon name={icon} size={15} />
          </span>
          <span className="window-title-text">{title}</span>
        </div>

        <div
          className="window-controls"
          onMouseDown={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="window-ctrl-btn"
            aria-label="Minimize"
            title="Minimize"
            onClick={onMinimize}
          >
            _
          </button>
          <button
            type="button"
            className="window-ctrl-btn"
            aria-label={isMaximized ? 'Restore' : 'Maximize'}
            title={isMaximized ? 'Restore' : 'Maximize'}
            onClick={onToggleMaximize}
          >
            {isMaximized ? '❐' : '□'}
          </button>
          <button
            type="button"
            className="window-ctrl-btn"
            aria-label="Close"
            title="Close"
            onClick={onClose}
          >
            X
          </button>
        </div>
      </div>

      {menuBarSlot ? <div className="window-menubar-slot">{menuBarSlot}</div> : null}

      <div className="window-content bevel-sunken">{children}</div>

      {statusBar ? <div className="window-statusbar bevel-sunken">{statusBar}</div> : null}
    </div>
  );
}
