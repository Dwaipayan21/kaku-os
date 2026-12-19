import { PixelIcon } from '../components/icons/PixelIcons';
import './apps.css';

export function AboutApp({ close }) {
  return (
    <div className="app-about">
      <div className="app-about-header">
        <PixelIcon name="about" size={44} />
        <div>
          <h2 className="app-about-title">RetroOS v0.1</h2>
          <p className="app-about-sub">32-Bit Desktop Shell Environment</p>
        </div>
      </div>

      <div className="app-about-specs bevel-sunken">
        <div>System: RetroOS Shell (Build 1995.01)</div>
        <div>Base Memory: 640 KB Conventional</div>
        <div>Extended Memory: 15,360 KB OK</div>
        <div>Display: 640x480 VGA / CRT Scanline</div>
      </div>

      <div className="app-about-actions">
        <button type="button" className="retro-button" onClick={close}>
          OK
        </button>
      </div>
    </div>
  );
}
