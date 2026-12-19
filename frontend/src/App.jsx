import { useState, useEffect, useCallback, useRef } from 'react';
import { WindowProvider, useWindows } from './context/WindowContext';
import { BootScreen } from './components/Boot/BootScreen';
import { ShutdownDialog, ShutdownScreen } from './components/Boot/ShutdownModal';
import { MenuBar } from './components/MenuBar/MenuBar';
import { Desktop } from './components/Desktop/Desktop';
import { Taskbar } from './components/Taskbar/Taskbar';
import { CRTOverlay } from './components/CRTOverlay/CRTOverlay';
import { DesktopPet } from './components/DesktopPet/DesktopPet';

function DesktopShell({ onShutdown }) {
  const { openApp } = useWindows();
  const [showShutdownConfirm, setShowShutdownConfirm] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const initializedRef = useRef(false);
  const busyTimerRef = useRef(null);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    openApp('placeholder', {
      title: 'Welcome',
      icon: 'placeholder',
      props: {
        icon: 'placeholder',
        message: 'Welcome to RetroOS v0.1. Drag, resize, minimize, or maximize this window.',
      },
    });
  }, [openApp]);

  useEffect(() => {
    return () => {
      if (busyTimerRef.current) {
        clearTimeout(busyTimerRef.current);
      }
    };
  }, []);

  const handleRefreshDesktop = useCallback(() => {
    setIsBusy(true);
    if (busyTimerRef.current) {
      clearTimeout(busyTimerRef.current);
    }
    busyTimerRef.current = setTimeout(() => {
      setIsBusy(false);
    }, 550);
  }, []);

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

  const handleShutdown = useCallback(() => {
    setPhase('shutdown');
  }, []);

  const handleRestart = useCallback(() => {
    setPhase('boot');
  }, []);

  return (
    <>
      {phase === 'boot' ? <BootScreen onComplete={handleBootComplete} /> : null}
      {phase === 'desktop' ? (
        <WindowProvider>
          <DesktopShell onShutdown={handleShutdown} />
        </WindowProvider>
      ) : null}
      {phase === 'shutdown' ? <ShutdownScreen onRestart={handleRestart} /> : null}
      <CRTOverlay />
    </>
  );
}
