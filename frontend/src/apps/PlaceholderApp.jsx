import { PixelIcon } from '../components/icons/PixelIcons';
import './apps.css';

export function PlaceholderApp({ close, windowProps }) {
  const message =
    windowProps?.message || 'This application has not been installed yet.';
  const iconName = windowProps?.icon || 'placeholder';

  return (
    <div className="app-placeholder">
      <PixelIcon name={iconName} size={44} />
      <p className="app-placeholder-msg">{message}</p>
      <button type="button" className="retro-button" onClick={close}>
        OK
      </button>
    </div>
  );
}
