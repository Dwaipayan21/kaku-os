import { useWindows } from '../../context/WindowContext';
import { TaskbarButton } from './TaskbarButton';
import { SystemTray } from './SystemTray';
import './Taskbar.css';

export function Taskbar() {
  const { state, toggleFromTaskbar } = useWindows();

  const windowList = Object.values(state.windows);

  return (
    <footer className="taskbar" aria-label="Taskbar">
      <div className="taskbar-windows">
        {windowList.map((win) => (
          <TaskbarButton
            key={win.id}
            win={win}
            isActive={state.activeId === win.id && !win.isMinimized}
            onClick={() => toggleFromTaskbar(win.id)}
          />
        ))}
      </div>
      <SystemTray />
    </footer>
  );
}
