import { DesktopIcon } from './DesktopIcon';
import './Desktop.css';

const LEFT_ICONS = [
  { id: 'disk-a', label: 'Disk A', icon: 'disk' },
  { id: 'docs', label: 'Docs', icon: 'docs' },
  { id: 'calculator', label: 'Calculator', icon: 'calculator' },
  { id: 'bin', label: 'Bin', icon: 'bin' },
  {
    id: 'internet-explorer',
    appId: 'internet-explorer',
    label: 'Internet Explorer',
    icon: 'internet-explorer',
  },
];

const RIGHT_ICONS = [
  { id: 'printer', label: 'Printer', icon: 'printer' },
  { id: 'clock', label: 'Clock', icon: 'clock' },
  { id: 'colors', label: 'Colors', icon: 'colors' },
];

export function DesktopIcons({ selectedId, onSelect, onOpen }) {
  return (
    <div className="desktop-icons-layer">
      <div className="desktop-icons-column">
        {LEFT_ICONS.map((item) => (
          <DesktopIcon
            key={item.id}
            item={item}
            isSelected={selectedId === item.id}
            onSelect={onSelect}
            onOpen={onOpen}
          />
        ))}
      </div>

      <div className="desktop-icons-column">
        {RIGHT_ICONS.map((item) => (
          <DesktopIcon
            key={item.id}
            item={item}
            isSelected={selectedId === item.id}
            onSelect={onSelect}
            onOpen={onOpen}
          />
        ))}
      </div>
    </div>
  );
}
