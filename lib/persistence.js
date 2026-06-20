import { restoreWindowBounds, snapshotWindows } from "./windowManager.js";

export function serializeSession(appState) {
  return {
    workspaceId: appState.manager.workspaceId,
    activeWindowId: appState.manager.activeWindowId,
    displays: appState.manager.displays.map((display) => ({ ...display })),
    windows: snapshotWindows(appState.manager),
    recentFiles: [...appState.recentFiles],
    lastClosedAt: appState.lastClosedAt ?? null
  };
}

export function restoreSession(snapshot, displays) {
  const targetDisplays = displays ?? snapshot.displays ?? [];
  const restoredWindows = snapshot.windows.map((window) => ({
    id: window.id,
    title: window.title,
    activeTabId: window.activeTabId,
    bounds: restoreWindowBounds(window.bounds, targetDisplays),
    tabs: window.tabs.map((tab) => ({ ...tab }))
  }));

  const activeWindowId = restoredWindows.some((window) => window.id === snapshot.activeWindowId)
    ? snapshot.activeWindowId
    : restoredWindows[0]?.id ?? null;

  return {
    workspaceId: snapshot.workspaceId,
    activeWindowId,
    displays: targetDisplays.map((display) => ({ ...display })),
    windows: restoredWindows,
    recentFiles: [...snapshot.recentFiles],
    lastClosedAt: snapshot.lastClosedAt ?? null
  };
}
