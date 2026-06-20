export function createWindowManager(session) {
  return {
    workspaceId: session.workspaceId,
    displays: cloneDisplays(session.displays),
    windows: session.windows.map(cloneWindow),
    activeWindowId: session.windows[0]?.id ?? null
  };
}

export function getActiveWindow(manager) {
  return manager.windows.find((window) => window.id === manager.activeWindowId) ?? null;
}

export function getActiveTab(window) {
  if (!window) {
    return null;
  }
  return window.tabs.find((tab) => tab.id === window.activeTabId) ?? window.tabs[0] ?? null;
}

export function focusWindow(manager, windowId) {
  if (manager.windows.some((window) => window.id === windowId)) {
    manager.activeWindowId = windowId;
  }
  return manager;
}

export function markActiveTabDirty(manager, dirty = true) {
  const tab = getActiveTab(getActiveWindow(manager));
  if (tab) {
    tab.dirty = dirty;
  }
  return manager;
}

export function closeActiveTab(manager, options = {}) {
  const window = getActiveWindow(manager);
  const tab = getActiveTab(window);
  if (!window || !tab) {
    return { closed: false, reason: "no-active-tab" };
  }

  if (tab.dirty && !options.discardUnsaved) {
    return { closed: false, reason: "dirty", tabId: tab.id };
  }

  window.tabs = window.tabs.filter((candidate) => candidate.id !== tab.id);
  window.activeTabId = window.tabs[0]?.id ?? null;
  return { closed: true, tabId: tab.id };
}

export function closeWindow(manager, windowId, options = {}) {
  const targetId = windowId ?? manager.activeWindowId;
  const targetWindow = manager.windows.find((window) => window.id === targetId);
  if (!targetWindow) {
    return { closed: false, reason: "no-such-window", windowId: targetId };
  }

  const dirtyTabs = targetWindow.tabs.filter((tab) => tab.dirty);
  if (dirtyTabs.length > 0 && !options.discardUnsaved) {
    return {
      closed: false,
      reason: "dirty",
      windowId: targetId,
      dirtyTabs: dirtyTabs.map((tab) => tab.id)
    };
  }

  const beforeCount = manager.windows.length;
  manager.windows = manager.windows.filter((window) => window.id !== targetId);

  if (manager.activeWindowId === targetId) {
    manager.activeWindowId = manager.windows[0]?.id ?? null;
  }

  return { closed: manager.windows.length !== beforeCount, windowId: targetId };
}

export function restoreWindowBounds(savedBounds, displays) {
  const primary = displays[0];
  const display = displays.find((candidate) => candidate.id === savedBounds.displayId) ?? primary;
  const next = {
    x: savedBounds.x,
    y: savedBounds.y,
    width: savedBounds.width,
    height: savedBounds.height
  };

  const minX = display.x;
  const maxX = display.x + display.width - next.width;
  const minY = display.y;
  const maxY = display.y + display.height - next.height;

  if (next.x < minX) {
    next.x = minX;
  }
  if (next.x > maxX) {
    next.x = maxX < minX ? minX : maxX;
  }
  if (next.y < minY) {
    next.y = minY;
  }
  if (next.y > maxY) {
    next.y = maxY < minY ? minY : maxY;
  }
  return next;
}

export function snapshotWindows(manager) {
  return manager.windows.map((window) => ({
    id: window.id,
    title: window.title,
    activeTabId: window.activeTabId,
    bounds: { ...window.bounds },
    tabs: window.tabs.map((tab) => ({ ...tab }))
  }));
}

function cloneWindow(window) {
  return {
    id: window.id,
    title: window.title,
    activeTabId: window.activeTabId,
    bounds: { ...window.bounds },
    tabs: window.tabs.map((tab) => ({ ...tab }))
  };
}

function cloneDisplays(displays) {
  return displays.map((display) => ({ ...display }));
}
