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

export function updateMenuAfterCommand(menuState, manager, command) {
  const nextState = createMenuState(manager);
  menuState.file = nextState.file;
  menuState.edit = nextState.edit;
  menuState.window = nextState.window;
  return menuState;
}
