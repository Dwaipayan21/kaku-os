import { useRef } from 'react';
import { useStartMenu } from '../../hooks/useStartMenu';
import { StartButton } from './StartButton';
import { StartMenu } from './StartMenu';
import { TaskbarSearch } from './TaskbarSearch';
import { TaskbarAppRegion } from './TaskbarAppRegion';
import { SystemTray } from './SystemTray';
import './Taskbar.css';

export function Taskbar({ onRequestShutdown, onRestart, onSearch }) {
  const { isOpen, close, toggle } = useStartMenu();
  const startButtonRef = useRef(null);

  return (
    <>
      {isOpen ? (
        <StartMenu
          onClose={close}
          startButtonRef={startButtonRef}
          onRequestShutdown={onRequestShutdown}
          onRestart={onRestart}
        />
      ) : null}

      <footer className="taskbar" aria-label="Taskbar">
        <StartButton ref={startButtonRef} isOpen={isOpen} onClick={toggle} />
        <div className="taskbar-divider" aria-hidden="true" />
        <TaskbarSearch onSearch={onSearch} />
        <div className="taskbar-divider" aria-hidden="true" />
        <TaskbarAppRegion />
        <SystemTray />
      </footer>
    </>
  );
}
