import { useMemo, useRef } from 'react';
import { DesktopIcon } from './DesktopIcon';
import { useIconDrag } from './useIconDrag';
import './Desktop.css';

const LEFT_ICONS = [
  { id: 'disk-a', label: 'Disk A', icon: 'disk' },
  { id: 'docs', label: 'Docs', icon: 'docs' },
  { id: 'calculator', label: 'Calculator', icon: 'calculator', appId: 'sad-calculator' },
  { id: 'bin-legacy', label: 'Bin', icon: 'bin' },
  {
    id: 'internet-explorer',
    appId: 'internet-explorer',
    label: 'Internet Explorer',
    icon: 'internet-explorer',
  },
  { id: 'bin', label: 'Bin', icon: 'bin', appId: 'sentient-recycle-bin' },
];

const RIGHT_ICONS = [
  { id: 'printer', label: 'Printer', icon: 'printer' },
  { id: 'clock', label: 'Clock', icon: 'clock', appId: 'angry-clock' },
  { id: 'notepad', label: 'Notepad', icon: 'notepad', appId: 'notepad' },
  { id: 'colors', label: 'Colors', icon: 'colors' },
];

export function DesktopIcons({ selectedId, onSelect, onOpen }) {
  const layerRef = useRef(null);
  const allIcons = useMemo(() => [...LEFT_ICONS, ...RIGHT_ICONS], []);
  const knownIds = useMemo(() => new Set(allIcons.map((i) => i.id)), [allIcons]);

  const {
    draggingId,
    registerIconRef,
    getRenderedPosition,
    getIconSize,
    getIconHandlers,
  } = useIconDrag({
    layerRef,
    knownIds,
    onSelect,
    onOpen,
  });

  const renderColumn = (items) =>
    items.map((item) => {
      const movedPos = getRenderedPosition(item.id);
      if (movedPos) {
        const size = getIconSize(item.id);
        return (
          <div
            key={`slot-${item.id}`}
            className="desktop-icon-slot"
            style={{ width: `${size.width}px`, height: `${size.height}px` }}
            aria-hidden="true"
          />
        );
      }

      return (
        <DesktopIcon
          key={item.id}
          item={item}
          isSelected={selectedId === item.id}
          isDragging={draggingId === item.id}
          positionedStyle={null}
          iconRef={(el) => registerIconRef(item.id, el)}
          handlers={getIconHandlers(item)}
        />
      );
    });

  return (
    <div ref={layerRef} className="desktop-icons-layer">
      <div className="desktop-icons-column">{renderColumn(LEFT_ICONS)}</div>
      <div className="desktop-icons-column">{renderColumn(RIGHT_ICONS)}</div>

      {allIcons.map((item) => {
        const movedPos = getRenderedPosition(item.id);
        if (!movedPos) return null;

        return (
          <DesktopIcon
            key={item.id}
            item={item}
            isSelected={selectedId === item.id}
            isDragging={draggingId === item.id}
            positionedStyle={{ left: `${movedPos.x}px`, top: `${movedPos.y}px` }}
            iconRef={(el) => registerIconRef(item.id, el)}
            handlers={getIconHandlers(item)}
          />
        );
      })}
    </div>
  );
}
