import { useState, useRef, useEffect, useCallback } from 'react';
import { useWindows } from '../../context/WindowContext';
import { useClock } from '../../hooks/useClock';
import { useClickOutside } from '../../hooks/useClickOutside';
import { DropdownMenu } from './DropdownMenu';
import './MenuBar.css';

export function MenuBar({ onRequestShutdown, onRefreshDesktop }) {
  const {
    state,
    openApp,
    closeWindow,
    tileWindows,
    cascadeWindows,
    minimizeAll,
  } = useWindows();
  const { time } = useClock();

  const [openMenuKey, setOpenMenuKey] = useState(null);
  const [dropdownPos, setDropdownPos] = useState({ left: 0 });
  const barRef = useRef(null);
  const triggerRefs = useRef({});

  const closeMenu = useCallback(() => setOpenMenuKey(null), []);
  useClickOutside(barRef, closeMenu, openMenuKey !== null);

  useEffect(() => {
    if (!openMenuKey) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenMenuKey(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openMenuKey]);

  const menus = [
    {
      key: 'file',
      label: 'FILE',
      items: [
        {
          label: 'New Window',
          shortcut: 'Ctrl+N',
          action: () => openApp('placeholder', { title: 'New Window' }),
        },
        {
          label: 'Close Window',
          shortcut: 'Ctrl+W',
          disabled: !state.activeId,
          action: () => state.activeId && closeWindow(state.activeId),
        },
        { type: 'separator' },
        {
          label: 'Shut Down...',
          action: onRequestShutdown,
        },
      ],
    },
    {
      key: 'edit',
      label: 'EDIT',
      items: [
        { label: 'Undo', shortcut: 'Ctrl+Z', disabled: true },
        { type: 'separator' },
        { label: 'Cut', shortcut: 'Ctrl+X', disabled: true },
        { label: 'Copy', shortcut: 'Ctrl+C', disabled: true },
        { label: 'Paste', shortcut: 'Ctrl+V', disabled: true },
      ],
    },
    {
      key: 'view',
      label: 'VIEW',
      items: [
        { label: 'Tile Windows', action: tileWindows },
        { label: 'Cascade Windows', action: cascadeWindows },
        { label: 'Minimize All', action: minimizeAll },
      ],
    },
    {
      key: 'goto',
      label: 'GOTO',
      items: [{ label: 'Desktop', action: minimizeAll }],
    },
    {
      key: 'tools',
      label: 'TOOLS',
      items: [{ label: 'Refresh Desktop', action: onRefreshDesktop }],
    },
    {
      key: 'help',
      label: 'HELP',
      items: [{ label: 'About RetroOS', action: () => openApp('about') }],
    },
  ];

  const openMenu = (key) => {
    const el = triggerRefs.current[key];
    if (el) {
      const rect = el.getBoundingClientRect();
      const left = Math.min(rect.left, Math.max(0, window.innerWidth - 216));
      setDropdownPos({ left });
    }
    setOpenMenuKey(key);
  };

  const handleTriggerClick = (key) => {
    if (openMenuKey === key) {
      setOpenMenuKey(null);
    } else {
      openMenu(key);
    }
  };

  const handleTriggerMouseEnter = (key) => {
    if (openMenuKey !== null && openMenuKey !== key) {
      openMenu(key);
    }
  };

  const activeMenu = menus.find((m) => m.key === openMenuKey);

  return (
    <header className="menubar" ref={barRef}>
      <nav className="menubar-items" aria-label="System Menu Bar">
        {menus.map((menu) => (
          <div key={menu.key} className="menubar-item-wrap">
            <button
              ref={(el) => {
                triggerRefs.current[menu.key] = el;
              }}
              type="button"
              className={`menubar-trigger ${openMenuKey === menu.key ? 'is-open' : ''}`}
              aria-haspopup="true"
              aria-expanded={openMenuKey === menu.key}
              onClick={() => handleTriggerClick(menu.key)}
              onMouseEnter={() => handleTriggerMouseEnter(menu.key)}
            >
              {menu.label}
            </button>
          </div>
        ))}
      </nav>

      {activeMenu ? (
        <DropdownMenu
          items={activeMenu.items}
          position={dropdownPos}
          onSelect={(item) => {
            setOpenMenuKey(null);
            item.action?.();
          }}
        />
      ) : null}

      <div className="menubar-right">
        <span className="menubar-indicator" title="System Active" aria-hidden="true" />
        <span className="menubar-clock" aria-label="Current Time">
          {time}
        </span>
      </div>
    </header>
  );
}
