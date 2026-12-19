import { useClock } from '../../hooks/useClock';
import { PixelIcon } from '../icons/PixelIcons';
import './Taskbar.css';

export function SystemTray() {
  const { time } = useClock();

  return (
    <div className="system-tray bevel-sunken">
      <div className="system-tray-icons" aria-hidden="true">
        <PixelIcon name="speaker" size={14} />
        <PixelIcon name="drive" size={14} />
      </div>
      <span aria-label="System Tray Clock">{time}</span>
    </div>
  );
}
