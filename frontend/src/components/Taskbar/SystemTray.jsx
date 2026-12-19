import { useClock } from '../../hooks/useClock';
import { PixelIcon } from '../icons/PixelIcons';
import './Taskbar.css';

export function SystemTray() {
  const { time, now } = useClock();

  const fullDate = now.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="system-tray recessed">
      <div className="system-tray-icons" aria-hidden="true">
        <PixelIcon name="speaker" size={16} />
        <PixelIcon name="drive" size={16} />
      </div>
      <span className="system-tray-clock" title={fullDate} aria-label="System Tray Clock">
        {time}
      </span>
    </div>
  );
}
