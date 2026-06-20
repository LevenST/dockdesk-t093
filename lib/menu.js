import { getActiveTab, getActiveWindow } from "./windowManager.js";

export function createMenuState(manager) {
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

export function updateMenuAfterCommand(menuState, command) {
  if (command === "save") {
    menuState.file.save = false;
  }
  if (command === "close-tab") {
    menuState.file.closeTab = false;
  }
  return menuState;
}
