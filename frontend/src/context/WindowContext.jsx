import { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import { appRegistry } from '../apps/registry';

const MENUBAR_HEIGHT = 30;
const TASKBAR_HEIGHT = 48;
const TITLEBAR_HEIGHT = 26;
const CASCADE_STEP = 28;

function getWorkspaceSize() {
  return {
    width: Math.max(320, window.innerWidth),
    height: Math.max(200, window.innerHeight - MENUBAR_HEIGHT - TASKBAR_HEIGHT),
  };
}

/**
 * Clamps window position so the title bar can never be dragged
 * fully off-screen or under the menu bar / taskbar.
 */
function clampPosition(x, y, width, workspace) {
  const minVisibleX = Math.min(80, width);
  const minX = -(width - minVisibleX);
  const maxX = Math.max(0, workspace.width - minVisibleX);
  const minY = 0;
  const maxY = Math.max(0, workspace.height - TITLEBAR_HEIGHT);

  return {
    x: Math.round(Math.max(minX, Math.min(x, maxX))),
    y: Math.round(Math.max(minY, Math.min(y, maxY))),
  };
}

function getNextActiveId(order, windows, excludeId = null) {
  for (let i = order.length - 1; i >= 0; i -= 1) {
    const id = order[i];
    if (id !== excludeId && windows[id] && !windows[id].isMinimized) {
      return id;
    }
  }
  return null;
}

const initialState = {
  windows: {},
  order: [],
  activeId: null,
  nextZ: 10,
  cascadeIndex: 0,
};

function windowReducer(state, action) {
  const workspace = getWorkspaceSize();

  switch (action.type) {
    case 'OPEN_WINDOW': {
      const { appId, overrides = {} } = action.payload;
      const entry = appRegistry[appId];
      if (!entry) return state;

      // Single-instance check: focus/restore existing window instead of duplicating
      if (!entry.allowMultiple) {
        const existing = Object.values(state.windows).find((w) => w.appId === appId);
        if (existing) {
          const newOrder = [...state.order.filter((id) => id !== existing.id), existing.id];
          const nextZ = state.nextZ + 1;
          return {
            ...state,
            windows: {
              ...state.windows,
              [existing.id]: {
                ...existing,
                isMinimized: false,
                zIndex: nextZ,
              },
            },
            order: newOrder,
            activeId: existing.id,
            nextZ,
          };
        }
      }

      const id = `${appId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const defaultSize = overrides.defaultSize || entry.defaultSize || { width: 420, height: 300 };
      const minSize = overrides.minSize || entry.minSize || { width: 240, height: 160 };

      const isNarrow = window.innerWidth < 768;
      let width = isNarrow
        ? Math.min(defaultSize.width, workspace.width - 16)
        : Math.min(defaultSize.width, workspace.width - 24);
      let height = Math.min(defaultSize.height, workspace.height - 24);

      width = Math.max(Math.min(minSize.width, workspace.width), width);
      height = Math.max(Math.min(minSize.height, workspace.height), height);

      const shouldAutoMaximize =
        workspace.width < minSize.width || workspace.height < minSize.height;

      // Cascade position with wrap-around
      const maxStepsX = Math.max(1, Math.floor((workspace.width - width - 32) / CASCADE_STEP));
      const maxStepsY = Math.max(1, Math.floor((workspace.height - height - 32) / CASCADE_STEP));
      const stepCount = Math.max(1, Math.min(maxStepsX, maxStepsY, 8));
      const slot = state.cascadeIndex % stepCount;

      const rawX = (isNarrow ? 8 : 36) + slot * CASCADE_STEP;
      const rawY = 20 + slot * CASCADE_STEP;
      const clamped = clampPosition(rawX, rawY, width, workspace);

      const nextZ = state.nextZ + 1;
      const newWindow = {
        id,
        appId,
        title: overrides.title || entry.title || 'Window',
        icon: overrides.icon || entry.icon || 'placeholder',
        x: shouldAutoMaximize ? 0 : clamped.x,
        y: shouldAutoMaximize ? 0 : clamped.y,
        width: shouldAutoMaximize ? workspace.width : width,
        height: shouldAutoMaximize ? workspace.height : height,
        minWidth: minSize.width,
        minHeight: minSize.height,
        isMinimized: false,
        isMaximized: shouldAutoMaximize,
        prevBounds: { x: clamped.x, y: clamped.y, width, height },
        zIndex: nextZ,
        props: overrides.props || {},
      };

      return {
        ...state,
        windows: {
          ...state.windows,
          [id]: newWindow,
        },
        order: [...state.order, id],
        activeId: id,
        nextZ,
        cascadeIndex: state.cascadeIndex + 1,
      };
    }

    case 'CLOSE_WINDOW': {
      const { id } = action.payload;
      if (!state.windows[id]) return state;

      const restWindows = { ...state.windows };
      delete restWindows[id];
      const nextOrder = state.order.filter((item) => item !== id);
      const nextActive =
        state.activeId === id ? getNextActiveId(nextOrder, restWindows) : state.activeId;

      return {
        ...state,
        windows: restWindows,
        order: nextOrder,
        activeId: nextActive,
      };
    }

    case 'FOCUS_WINDOW': {
      const { id } = action.payload;
      const win = state.windows[id];
      if (!win) return state;

      if (state.activeId === id && !win.isMinimized) {
        return state;
      }

      const nextZ = state.nextZ + 1;
      const nextOrder = [...state.order.filter((item) => item !== id), id];

      return {
        ...state,
        windows: {
          ...state.windows,
          [id]: {
            ...win,
            isMinimized: false,
            zIndex: nextZ,
          },
        },
        order: nextOrder,
        activeId: id,
        nextZ,
      };
    }

    case 'MINIMIZE_WINDOW': {
      const { id } = action.payload;
      const win = state.windows[id];
      if (!win || win.isMinimized) return state;

      const nextWindows = {
        ...state.windows,
        [id]: { ...win, isMinimized: true },
      };

      return {
        ...state,
        windows: nextWindows,
        activeId:
          state.activeId === id ? getNextActiveId(state.order, nextWindows, id) : state.activeId,
      };
    }

    case 'RESTORE_WINDOW': {
      const { id } = action.payload;
      const win = state.windows[id];
      if (!win) return state;

      const nextZ = state.nextZ + 1;
      const nextOrder = [...state.order.filter((item) => item !== id), id];

      return {
        ...state,
        windows: {
          ...state.windows,
          [id]: {
            ...win,
            isMinimized: false,
            zIndex: nextZ,
          },
        },
        order: nextOrder,
        activeId: id,
        nextZ,
      };
    }

    case 'TOGGLE_MAXIMIZE': {
      const { id } = action.payload;
      const win = state.windows[id];
      if (!win) return state;

      const nextZ = state.nextZ + 1;
      const nextOrder = [...state.order.filter((item) => item !== id), id];

      if (win.isMaximized) {
        const restore = win.prevBounds || { x: 40, y: 24, width: 420, height: 300 };
        const clamped = clampPosition(restore.x, restore.y, restore.width, workspace);
        return {
          ...state,
          windows: {
            ...state.windows,
            [id]: {
              ...win,
              isMaximized: false,
              x: clamped.x,
              y: clamped.y,
              width: Math.min(restore.width, workspace.width),
              height: Math.min(restore.height, workspace.height),
              zIndex: nextZ,
            },
          },
          order: nextOrder,
          activeId: id,
          nextZ,
        };
      }

      return {
        ...state,
        windows: {
          ...state.windows,
          [id]: {
            ...win,
            isMaximized: true,
            isMinimized: false,
            prevBounds: {
              x: win.x,
              y: win.y,
              width: win.width,
              height: win.height,
            },
            x: 0,
            y: 0,
            width: workspace.width,
            height: workspace.height,
            zIndex: nextZ,
          },
        },
        order: nextOrder,
        activeId: id,
        nextZ,
      };
    }

    case 'MOVE_WINDOW': {
      const { id, x, y } = action.payload;
      const win = state.windows[id];
      if (!win || win.isMaximized) return state;

      const clamped = clampPosition(x, y, win.width, workspace);
      return {
        ...state,
        windows: {
          ...state.windows,
          [id]: {
            ...win,
            x: clamped.x,
            y: clamped.y,
          },
        },
      };
    }

    case 'RESIZE_WINDOW': {
      const { id, width, height, x, y } = action.payload;
      const win = state.windows[id];
      if (!win || win.isMaximized) return state;

      const clamped = clampPosition(x, y, width, workspace);
      return {
        ...state,
        windows: {
          ...state.windows,
          [id]: {
            ...win,
            width: Math.max(win.minWidth, width),
            height: Math.max(win.minHeight, height),
            x: clamped.x,
            y: clamped.y,
          },
        },
      };
    }

    case 'TOGGLE_FROM_TASKBAR': {
      const { id } = action.payload;
      const win = state.windows[id];
      if (!win) return state;

      if (win.isMinimized) {
        return windowReducer(state, { type: 'RESTORE_WINDOW', payload: { id } });
      }
      if (state.activeId === id) {
        return windowReducer(state, { type: 'MINIMIZE_WINDOW', payload: { id } });
      }
      return windowReducer(state, { type: 'FOCUS_WINDOW', payload: { id } });
    }

    case 'SET_WINDOW_TITLE': {
      const { id, title } = action.payload;
      const win = state.windows[id];
      if (!win) return state;

      return {
        ...state,
        windows: {
          ...state.windows,
          [id]: {
            ...win,
            title,
          },
        },
      };
    }

    case 'CASCADE_WINDOWS': {
      const ids = state.order.filter((id) => state.windows[id]);
      let nextZ = state.nextZ;
      const nextWindows = { ...state.windows };

      ids.forEach((id, idx) => {
        const win = nextWindows[id];
        const w = Math.min(win.width, workspace.width - 24);
        const h = Math.min(win.height, workspace.height - 24);
        const slot = idx % 8;
        const clamped = clampPosition(24 + slot * CASCADE_STEP, 16 + slot * CASCADE_STEP, w, workspace);
        nextZ += 1;
        nextWindows[id] = {
          ...win,
          isMinimized: false,
          isMaximized: false,
          x: clamped.x,
          y: clamped.y,
          width: w,
          height: h,
          zIndex: nextZ,
        };
      });

      return {
        ...state,
        windows: nextWindows,
        activeId: ids[ids.length - 1] || null,
        nextZ,
      };
    }

    case 'TILE_WINDOWS': {
      const ids = state.order.filter((id) => state.windows[id] && !state.windows[id].isMinimized);
      if (ids.length === 0) return state;

      const cols = Math.ceil(Math.sqrt(ids.length));
      const rows = Math.ceil(ids.length / cols);
      const cellW = Math.floor(workspace.width / cols);
      const cellH = Math.floor(workspace.height / rows);

      const nextWindows = { ...state.windows };
      ids.forEach((id, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        nextWindows[id] = {
          ...nextWindows[id],
          isMaximized: false,
          x: col * cellW,
          y: row * cellH,
          width: col === cols - 1 ? workspace.width - col * cellW : cellW,
          height: row === rows - 1 ? workspace.height - row * cellH : cellH,
        };
      });

      return {
        ...state,
        windows: nextWindows,
      };
    }

    case 'MINIMIZE_ALL': {
      const nextWindows = {};
      Object.entries(state.windows).forEach(([id, win]) => {
        nextWindows[id] = { ...win, isMinimized: true };
      });
      return {
        ...state,
        windows: nextWindows,
        activeId: null,
      };
    }

    case 'CLAMP_ALL_WINDOWS': {
      const nextWindows = {};
      let changed = false;

      Object.entries(state.windows).forEach(([id, win]) => {
        if (win.isMaximized) {
          if (win.width !== workspace.width || win.height !== workspace.height) {
            changed = true;
            nextWindows[id] = {
              ...win,
              x: 0,
              y: 0,
              width: workspace.width,
              height: workspace.height,
            };
          } else {
            nextWindows[id] = win;
          }
        } else {
          const clamped = clampPosition(win.x, win.y, win.width, workspace);
          if (clamped.x !== win.x || clamped.y !== win.y) {
            changed = true;
            nextWindows[id] = { ...win, x: clamped.x, y: clamped.y };
          } else {
            nextWindows[id] = win;
          }
        }
      });

      return changed ? { ...state, windows: nextWindows } : state;
    }

    default:
      return state;
  }
}

const WindowContext = createContext(null);

export function WindowProvider({ children }) {
  const [state, dispatch] = useReducer(windowReducer, initialState);

  useEffect(() => {
    const handleResize = () => {
      dispatch({ type: 'CLAMP_ALL_WINDOWS' });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const openApp = useCallback((appId, overrides = {}) => {
    dispatch({ type: 'OPEN_WINDOW', payload: { appId, overrides } });
  }, []);

  const closeWindow = useCallback((id) => {
    dispatch({ type: 'CLOSE_WINDOW', payload: { id } });
  }, []);

  const focusWindow = useCallback((id) => {
    dispatch({ type: 'FOCUS_WINDOW', payload: { id } });
  }, []);

  const minimizeWindow = useCallback((id) => {
    dispatch({ type: 'MINIMIZE_WINDOW', payload: { id } });
  }, []);

  const restoreWindow = useCallback((id) => {
    dispatch({ type: 'RESTORE_WINDOW', payload: { id } });
  }, []);

  const toggleMaximize = useCallback((id) => {
    dispatch({ type: 'TOGGLE_MAXIMIZE', payload: { id } });
  }, []);

  const moveWindow = useCallback((id, x, y) => {
    dispatch({ type: 'MOVE_WINDOW', payload: { id, x, y } });
  }, []);

  const resizeWindow = useCallback((id, width, height, x, y) => {
    dispatch({ type: 'RESIZE_WINDOW', payload: { id, width, height, x, y } });
  }, []);

  const toggleFromTaskbar = useCallback((id) => {
    dispatch({ type: 'TOGGLE_FROM_TASKBAR', payload: { id } });
  }, []);

  const setWindowTitle = useCallback((id, title) => {
    dispatch({ type: 'SET_WINDOW_TITLE', payload: { id, title } });
  }, []);

  const cascadeWindows = useCallback(() => {
    dispatch({ type: 'CASCADE_WINDOWS' });
  }, []);

  const tileWindows = useCallback(() => {
    dispatch({ type: 'TILE_WINDOWS' });
  }, []);

  const minimizeAll = useCallback(() => {
    dispatch({ type: 'MINIMIZE_ALL' });
  }, []);

  return (
    <WindowContext.Provider
      value={{
        state,
        openApp,
        closeWindow,
        focusWindow,
        minimizeWindow,
        restoreWindow,
        toggleMaximize,
        moveWindow,
        resizeWindow,
        toggleFromTaskbar,
        setWindowTitle,
        cascadeWindows,
        tileWindows,
        minimizeAll,
      }}
    >
      {children}
    </WindowContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWindows() {
  const ctx = useContext(WindowContext);
  if (!ctx) {
    throw new Error('useWindows must be used within a WindowProvider');
  }
  return ctx;
}
