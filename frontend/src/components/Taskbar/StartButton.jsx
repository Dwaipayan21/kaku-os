import { forwardRef } from 'react';
import { PixelIcon } from '../icons/PixelIcons';
import './Taskbar.css';

export const StartButton = forwardRef(function StartButton({ isOpen, onClick }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      className={`start-button raised ${isOpen ? 'sunken-state' : ''}`}
      aria-haspopup="menu"
      aria-expanded={isOpen}
      aria-label="Start"
      onClick={onClick}
    >
      <span className="start-button-logo">
        <PixelIcon name="kaku" size={16} />
      </span>
      <span className="start-button-label">KAKU</span>
    </button>
  );
});
