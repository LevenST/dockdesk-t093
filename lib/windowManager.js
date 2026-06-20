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
    return {
      closed: false,
      reason: "dirty-tab",
      windowId: window.id,
      tabId: tab.id
    };
  }

  window.tabs = window.tabs.filter((candidate) => candidate.id !== tab.id);
  window.activeTabId = window.tabs[0]?.id ?? null;
  return { closed: true, tabId: tab.id, windowId: window.id };
}

export function closeWindow(manager, windowId, options = {}) {
  const targetId = windowId ?? manager.activeWindowId;
  const target = manager.windows.find((window) => window.id === targetId);
  if (!target) {
    return { closed: false, reason: "no-window", windowId: targetId };
  }

  const dirtyTabs = target.tabs.filter((tab) => tab.dirty);
  if (dirtyTabs.length > 0 && !options.discardUnsaved) {
    return {
      closed: false,
      reason: "dirty-tab",
      windowId: targetId,
      dirtyTabIds: dirtyTabs.map((tab) => tab.id)
    };
  }

  manager.windows = manager.windows.filter((window) => window.id !== targetId);

  if (manager.activeWindowId === targetId) {
    manager.activeWindowId = manager.windows[0]?.id ?? null;
  }

  return { closed: true, windowId: targetId };
}

export function restoreWindowBounds(savedBounds, displays) {
  if (!Array.isArray(displays) || displays.length === 0) {
    return {
      x: savedBounds.x,
      y: savedBounds.y,
      width: savedBounds.width,
      height: savedBounds.height
    };
  }

  const display =
    displays.find((candidate) => candidate.id === savedBounds.displayId) ?? displays[0];

  const width = Math.min(savedBounds.width, display.width);
  const height = Math.min(savedBounds.height, display.height);

  const minX = display.x;
  const maxX = display.x + display.width - width;
  const minY = display.y;
  const maxY = display.y + display.height - height;

  let x = savedBounds.x;
  let y = savedBounds.y;

  if (x < minX) {
    x = minX;
  }
  if (x > maxX) {
    x = maxX;
  }
  if (y < minY) {
    y = minY;
  }
  if (y > maxY) {
    y = maxY;
  }

  return { x, y, width, height };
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
