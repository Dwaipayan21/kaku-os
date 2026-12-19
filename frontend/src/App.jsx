import { useState, useCallback } from 'react';
import { WindowProvider } from './context/WindowContext';
import { BootScreen } from './components/Boot/BootScreen';
import { ShutdownLoading, ShutdownScreen } from './components/Boot/ShutdownModal';
import { Desktop } from './components/Desktop/Desktop';
import { WaveWallpaper } from './components/Desktop/WaveWallpaper';
import { Taskbar } from './components/Taskbar/Taskbar';
import { CRTOverlay } from './components/CRTOverlay/CRTOverlay';
import { DesktopPet } from './components/DesktopPet/DesktopPet';

function DesktopShell({ onShutdown, onRestart }) {
  return (
    <>
      <MenuBar
        onRequestShutdown={() => setShowShutdownConfirm(true)}
        onRefreshDesktop={handleRefreshDesktop}
      />
      <Desktop isBusy={isBusy} />
      <DesktopPet />
      <Taskbar />
      {showShutdownConfirm ? (
        <ShutdownDialog
          onCancel={() => setShowShutdownConfirm(false)}
          onConfirm={() => {
            setShowShutdownConfirm(false);
            onShutdown();
          }}
        />
      ) : null}
      <Desktop isBusy={false} />
      <Taskbar onRequestShutdown={onShutdown} onRestart={onRestart} />
    </>
  );
}

export default function App() {
  const [phase, setPhase] = useState(() => {
    const skip = localStorage.getItem('retroos_skip_boot') === 'true';
    return skip ? 'desktop' : 'boot';
  });

  const handleBootComplete = useCallback(() => {
    setPhase('desktop');
  }, []);

  const handleShutdownStart = useCallback(() => {
    setPhase('shutting-down');
  }, []);

  const handleShutdownComplete = useCallback(() => {
    setPhase('shutdown');
  }, []);

  const handleRestart = useCallback(() => {
    setPhase('boot');
  }, []);

  return (
    <>
      <WaveWallpaper paused={phase === 'shutdown' || phase === 'shutting-down'} />
      {phase === 'boot' ? <BootScreen onComplete={handleBootComplete} /> : null}
      {phase === 'desktop' ? (
        <WindowProvider>
          <DesktopShell onShutdown={handleShutdownStart} onRestart={handleRestart} />
        </WindowProvider>
      ) : null}
      {phase === 'shutting-down' ? (
        <ShutdownLoading onComplete={handleShutdownComplete} />
      ) : null}
      {phase === 'shutdown' ? <ShutdownScreen /> : null}
      <CRTOverlay />
    </>
  );
}
