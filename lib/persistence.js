import { restoreWindowBounds, snapshotWindows } from "./windowManager.js";

export function serializeSession(appState) {
  return {
    workspaceId: appState.manager.workspaceId,
    activeWindowId: appState.manager.activeWindowId,
    windows: snapshotWindows(appState.manager),
    recentFiles: [...appState.recentFiles],
    lastClosedAt: appState.lastClosedAt ?? null
  };
}

export function restoreSession(snapshot, displays) {
  return {
    workspaceId: snapshot.workspaceId,
    activeWindowId: snapshot.activeWindowId,
    displays,
    windows: snapshot.windows.map((window) => ({
      ...window,
      bounds: restoreWindowBounds(window.bounds, displays),
      tabs: window.tabs.map((tab) => ({ ...tab }))
    })),
    recentFiles: [...snapshot.recentFiles]
  };
}
