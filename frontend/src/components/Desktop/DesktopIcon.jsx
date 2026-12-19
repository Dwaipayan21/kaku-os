import { PixelIcon } from '../icons/PixelIcons';
import './Desktop.css';

export function DesktopIcon({
  item,
  isSelected,
  isDragging,
  positionedStyle,
  iconRef,
  handlers,
}) {
  return (
    <button
      ref={iconRef}
      type="button"
      className={`desktop-icon-btn ${isSelected ? 'is-selected' : ''} ${
        isDragging ? 'is-dragging' : ''
      } ${positionedStyle ? 'is-positioned' : ''}`}
      style={positionedStyle || undefined}
      draggable={false}
      onDragStart={(e) => e.preventDefault()}
      {...handlers}
    >
      <span
        className="desktop-icon-art"
        draggable={false}
        onDragStart={(e) => e.preventDefault()}
      >
        <PixelIcon name={item.icon} size={44} />
      </span>
      <span
        className="desktop-icon-label"
        draggable={false}
        onDragStart={(e) => e.preventDefault()}
      >
        {item.label}
      </span>
    </button>
  );
}
