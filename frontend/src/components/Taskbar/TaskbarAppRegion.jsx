import { useWindows } from '../../context/WindowContext';
import { TaskbarButton } from './TaskbarButton';
import './Taskbar.css';

/**
 * Plug-in region for running application buttons.
 * Reads open windows from WindowContext so future apps (File Explorer,
 * Browser, Notepad, Paint, etc.) appear here automatically with zero taskbar changes.
 */
export function TaskbarAppRegion() {
  const { state, toggleFromTaskbar } = useWindows();
  const windowList = Object.values(state.windows);

  return (
    <div className="taskbar-app-region" aria-label="Running Applications">
      {windowList.map((win) => (
        <TaskbarButton
          key={win.id}
          win={win}
          isActive={state.activeId === win.id && !win.isMinimized}
          onClick={() => toggleFromTaskbar(win.id)}
        />
      ))}
    </div>
  );
}
