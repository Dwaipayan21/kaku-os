import { useState, useEffect, useRef, useMemo } from 'react';
import { PixelIcon } from '../icons/PixelIcons';
import './Taskbar.css';

export function StartMenu({ onClose, startButtonRef, onRequestShutdown, onRestart }) {
  const menuRef = useRef(null);

  const items = useMemo(
    () => [
      {
        id: 'programs',
        label: 'Programs',
        icon: 'programs',
        hasArrow: true,
        disabled: true,
      },
      {
        id: 'documents',
        label: 'Documents',
        icon: 'docs',
        disabled: true,
      },
      {
        id: 'settings',
        label: 'Settings',
        icon: 'settings',
        disabled: true,
      },
      {
        id: 'windows',
        label: 'Windows',
        icon: 'windows',
        hasArrow: true,
        disabled: true,
      },
      {
        id: 'about',
        label: 'Help / About KAKU OS',
        icon: 'about',
        disabled: true,
      },
      { type: 'separator', id: 'sep-1' },
      {
        id: 'restart',
        label: 'Restart…',
        icon: 'restart',
        action: onRestart,
      },
      {
        id: 'shutdown',
        label: 'Shut Down…',
        icon: 'shutdown',
        bold: true,
        action: onRequestShutdown,
      },
    ],
    [onRestart, onRequestShutdown]
  );

  const enabledIndices = useMemo(
    () =>
      items
        .map((item, idx) => (item.type !== 'separator' && !item.disabled ? idx : -1))
        .filter((idx) => idx !== -1),
    [items]
  );

  const [activeIndex, setActiveIndex] = useState(() => enabledIndices[0] ?? 0);

  useEffect(() => {
    const handlePointerDown = (e) => {
      if (
        menuRef.current?.contains(e.target) ||
        startButtonRef?.current?.contains(e.target)
      ) {
        return;
      }
      onClose();
    };

    const handleWindowBlur = () => {
      onClose();
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        startButtonRef?.current?.focus();
        return;
      }

      if (enabledIndices.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const pos = enabledIndices.indexOf(activeIndex);
        const nextIdx = enabledIndices[(pos + 1) % enabledIndices.length];
        setActiveIndex(nextIdx);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const pos = enabledIndices.indexOf(activeIndex);
        const prevIdx =
          enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length];
        setActiveIndex(prevIdx);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const currentItem = items[activeIndex];
        if (currentItem && !currentItem.disabled) {
          onClose();
          currentItem.action?.();
        }
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [items, enabledIndices, activeIndex, onClose, startButtonRef]);

  return (
    <div
      ref={menuRef}
      className="start-menu retro-window"
      role="menu"
      aria-label="Start Menu"
    >
      <div className="start-menu-sidebar" aria-hidden="true">
        <span className="start-menu-sidebar-text">KAKU OS</span>
      </div>

      <div className="start-menu-list">
        {items.map((item, idx) => {
          if (item.type === 'separator') {
            return <div key={item.id} className="start-menu-separator" role="separator" />;
          }

          const isHighlighted = !item.disabled && activeIndex === idx;

          return (
            <div
              key={item.id}
              className="start-menu-item-wrap"
              onMouseEnter={() => {
                if (!item.disabled) {
                  setActiveIndex(idx);
                }
              }}
            >
              <button
                type="button"
                role="menuitem"
                aria-disabled={item.disabled ? 'true' : undefined}
                disabled={item.disabled}
                className={`start-menu-item ${isHighlighted ? 'is-highlighted' : ''} ${
                  item.bold ? 'is-bold' : ''
                }`}
                onClick={() => {
                  if (item.disabled) return;
                  onClose();
                  item.action?.();
                }}
              >
                <span className="start-menu-item-icon">
                  <PixelIcon name={item.icon} size={24} />
                </span>
                <span className="start-menu-item-label">{item.label}</span>
                {item.hasArrow ? <span className="start-menu-arrow">▶</span> : null}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
