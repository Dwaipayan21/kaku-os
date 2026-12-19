import { PixelIcon } from '../icons/PixelIcons';
import './Taskbar.css';

export function TaskbarButton({ win, isActive, onClick }) {
  return (
    <button
      type="button"
      className={`taskbar-btn raised ${isActive ? 'sunken-state is-active' : ''} ${
        win.isMinimized ? 'is-minimized' : ''
      }`}
      onClick={onClick}
      title={win.title}
      aria-pressed={isActive}
    >
      <span className="taskbar-btn-icon">
        <PixelIcon name={win.icon} size={16} />
      </span>
      <span className="taskbar-btn-title">{win.title}</span>
    </button>
  );
}
