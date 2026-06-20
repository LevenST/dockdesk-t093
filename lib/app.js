import { createMenuState, updateMenuAfterCommand } from "./menu.js";
import { commandFromKeyEvent, shouldHandleShortcut } from "./shortcuts.js";
import { createRecentFiles, recordRecentFile } from "./recentFiles.js";
import {
  closeActiveTab,
  closeWindow,
  createWindowManager,
  getActiveTab,
  getActiveWindow,
  markActiveTabDirty
} from "./windowManager.js";
import { serializeSession } from "./persistence.js";

export function createDockDeskApp(session) {
  const manager = createWindowManager(session);
  return {
    manager,
    recentFiles: createRecentFiles(session.recentFiles),
    menuState: createMenuState(manager),
    lastCommand: null,
    lastClosedAt: null
  };
}

export function dispatchCommand(appState, command, options = {}) {
  appState.lastCommand = command;

  if (command === "mark-dirty") {
    markActiveTabDirty(appState.manager, true);
  }

  if (command === "save") {
    const tab = getActiveTab(getActiveWindow(appState.manager));
    if (tab) {
      tab.dirty = false;
      recordRecentFile(appState.recentFiles, tab.filePath);
    }
  }

  if (command === "close-tab") {
    closeActiveTab(appState.manager, { discardUnsaved: Boolean(options.discardUnsaved) });
  }

  if (command === "close-window") {
    closeWindow(appState.manager, options.windowId, {
      discardUnsaved: Boolean(options.discardUnsaved)
    });
  }

  updateMenuAfterCommand(appState.menuState, command, appState.manager);
  return appState;
}

export function handleKeyEvent(appState, event) {
  if (!shouldHandleShortcut(event)) {
    return { handled: false, command: null };
  }
  const command = commandFromKeyEvent(event);
  dispatchCommand(appState, command);
  return { handled: true, command };
}

export function closeApplication(appState, now = new Date("2026-01-01T00:00:00.000Z")) {
  const dirtyTabs = appState.manager.windows.flatMap((window) =>
    window.tabs.filter((tab) => tab.dirty).map((tab) => ({ windowId: window.id, tabId: tab.id }))
  );

  if (dirtyTabs.length > 0) {
    return {
      canClose: false,
      dirtyTabs,
      snapshot: null
    };
  }

  appState.lastClosedAt = now.toISOString();
  const snapshot = serializeSession(appState);
  return {
    canClose: true,
    dirtyTabs,
    snapshot
  };
}

export function getAppSnapshot(appState) {
  return serializeSession(appState);
}
