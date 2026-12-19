import { PixelIcon } from '../icons/PixelIcons';
import './Desktop.css';

export function DesktopIcon({ item, isSelected, onSelect, onOpen }) {
  const handlePointerUp = (e) => {
    if (e.pointerType === 'touch') {
      onOpen(item);
    }
  };

  return (
    <button
      type="button"
      className={`desktop-icon-btn ${isSelected ? 'is-selected' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(item.id);
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onOpen(item);
      }}
      onPointerUp={handlePointerUp}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          onOpen(item);
        }
      }}
    >
      <span className="desktop-icon-art">
        <PixelIcon name={item.icon} size={44} />
      </span>
      <span className="desktop-icon-label">{item.label}</span>
    </button>
  );
}
