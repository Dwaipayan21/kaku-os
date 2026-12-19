import { forwardRef, useCallback } from 'react';
import { Rnd } from 'react-rnd';
import { useWindows } from '../../context/WindowContext';
import { WindowFrame } from './WindowFrame';

/**
 * Higher-Order Component that wraps any application component in a full
 * RetroOS window with drag, resize, minimize, maximize/restore, focus, and close.
 *
 * All window chrome and window-manager interactions live here so individual
 * applications stay completely decoupled from the windowing system.
 */
export function withWindow(WrappedComponent, options = {}) {
  const {
    resizable = true,
    statusBar = null,
    menuBarSlot = null,
  } = options;

  const componentName =
    WrappedComponent.displayName || WrappedComponent.name || 'Component';

  const WindowedApp = forwardRef(function WindowedApp({ id }, ref) {
    const {
      state,
      focusWindow,
      closeWindow,
      minimizeWindow,
      toggleMaximize,
      moveWindow,
      resizeWindow,
      setWindowTitle,
    } = useWindows();

    const win = state.windows[id];

    const handleClose = useCallback(() => closeWindow(id), [closeWindow, id]);
    const handleMinimize = useCallback(() => minimizeWindow(id), [minimizeWindow, id]);
    const handleToggleMaximize = useCallback(
      () => toggleMaximize(id),
      [toggleMaximize, id]
    );
    const handleSetTitle = useCallback(
      (newTitle) => setWindowTitle(id, newTitle),
      [setWindowTitle, id]
    );

    if (!win) return null;

    const isActive = state.activeId === id;

    const injectedProps = {
      windowId: id,
      isActive,
      close: handleClose,
      minimize: handleMinimize,
      setTitle: handleSetTitle,
      windowProps: win.props,
    };

    const resolvedStatusBar =
      typeof statusBar === 'function' ? statusBar(injectedProps) : statusBar;

    const resolvedMenuSlot =
      typeof menuBarSlot === 'function' ? menuBarSlot(injectedProps) : menuBarSlot;

    return (
      <Rnd
        className="window-rnd"
        size={{ width: win.width, height: win.height }}
        position={{ x: win.x, y: win.y }}
        minWidth={win.minWidth}
        minHeight={win.minHeight}
        bounds="parent"
        dragHandleClassName="window-titlebar"
        cancel=".window-controls"
        disableDragging={win.isMaximized}
        enableResizing={!win.isMaximized && resizable}
        style={{
          zIndex: win.zIndex,
          display: win.isMinimized ? 'none' : 'block',
        }}
        onMouseDown={() => focusWindow(id)}
        onDragStop={(_e, d) => {
          moveWindow(id, d.x, d.y);
        }}
        onResizeStop={(_e, _dir, elementRef, _delta, position) => {
          resizeWindow(
            id,
            parseInt(elementRef.style.width, 10),
            parseInt(elementRef.style.height, 10),
            position.x,
            position.y
          );
        }}
      >
        <WindowFrame
          title={win.title}
          icon={win.icon}
          isActive={isActive}
          isMaximized={win.isMaximized}
          onMinimize={handleMinimize}
          onToggleMaximize={handleToggleMaximize}
          onClose={handleClose}
          menuBarSlot={resolvedMenuSlot}
          statusBar={resolvedStatusBar}
        >
          <WrappedComponent ref={ref} {...injectedProps} />
        </WindowFrame>
      </Rnd>
    );
  });

  WindowedApp.displayName = `withWindow(${componentName})`;
  return WindowedApp;
}
