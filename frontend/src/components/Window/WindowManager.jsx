import { useWindows } from '../../context/WindowContext';
import { appRegistry } from '../../apps/registry';
import './Window.css';

export function WindowManager() {
  const { state } = useWindows();

  return (
    <div className="window-manager">
      {state.order.map((id) => {
        const win = state.windows[id];
        if (!win) return null;

        const entry = appRegistry[win.appId];
        if (!entry || !entry.component) return null;

        const AppWindowComponent = entry.component;
        return <AppWindowComponent key={id} id={id} />;
      })}
    </div>
  );
}
