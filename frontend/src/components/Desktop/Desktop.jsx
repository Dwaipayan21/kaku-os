import { useState, useCallback } from 'react';
import { useWindows } from '../../context/WindowContext';
import { DesktopIcons } from './DesktopIcons';
import { WindowManager } from '../Window/WindowManager';
import './Desktop.css';

export function Desktop({ isBusy }) {
  const { openApp } = useWindows();
  const [selectedIconId, setSelectedIconId] = useState(null);

  const handleOpenIcon = useCallback(
    (item) => {
      if (item.appId) {
        openApp(item.appId);
        return;
      }

      openApp('placeholder', {
        title: item.label,
        icon: item.icon,
        props: {
          icon: item.icon,
          message: `${item.label} has not been installed yet.`,
        },
      });
    },
    [openApp]
  );

  return (
    <main
      className={`desktop ${isBusy ? 'cursor-busy' : ''}`}
      onClick={() => setSelectedIconId(null)}
    >
      <div className="desktop-workspace">
        <DesktopIcons
          selectedId={selectedIconId}
          onSelect={setSelectedIconId}
          onOpen={handleOpenIcon}
        />
        <WindowManager />
      </div>
    </main>
  );
}
