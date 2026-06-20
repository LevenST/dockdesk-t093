import { getActiveTab, getActiveWindow } from "./windowManager.js";

export function createMenuState(manager) {
  return computeMenuState(manager);
}

export function refreshMenuState(menuState, manager) {
  const next = computeMenuState(manager);
  menuState.file = next.file;
  menuState.edit = next.edit;
  menuState.window = next.window;
  return menuState;
}

export function updateMenuAfterCommand(menuState, command, manager) {
  if (manager) {
    return refreshMenuState(menuState, manager);
  }
  if (command === "save") {
    menuState.file.save = false;
  }
  if (command === "close-tab") {
    menuState.file.closeTab = false;
  }
  return menuState;
}

function computeMenuState(manager) {
  const activeWindow = getActiveWindow(manager);
  const activeTab = getActiveTab(activeWindow);
  return {
    file: {
      save: Boolean(activeTab?.dirty),
      closeTab: Boolean(activeTab),
      closeWindow: Boolean(activeWindow)
    },
    edit: {
      undo: Boolean(activeTab),
      redo: false
    },
    window: {
      detachTab: Boolean(activeTab),
      focusNext: manager.windows.length > 1
    }
  };
}
