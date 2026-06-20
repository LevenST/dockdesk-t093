import { getActiveTab, getActiveWindow } from "./windowManager.js";

export function createMenuState(manager) {
  return refreshMenuState({
    file: { save: false, closeTab: false, closeWindow: false },
    edit: { undo: false, redo: false },
    window: { detachTab: false, focusNext: false }
  }, manager);
}

function refreshMenuState(menuState, manager) {
  const activeWindow = getActiveWindow(manager);
  const activeTab = activeWindow ? getActiveTab(activeWindow) : null;
  menuState.file.save = Boolean(activeTab?.dirty);
  menuState.file.closeTab = Boolean(activeTab);
  menuState.file.closeWindow = Boolean(activeWindow);
  menuState.edit.undo = Boolean(activeTab);
  menuState.edit.redo = false;
  menuState.window.detachTab = Boolean(activeTab);
  menuState.window.focusNext = manager.windows.length > 1;
  return menuState;
}

export function updateMenuAfterCommand(menuState, command, manager) {
  return refreshMenuState(menuState, manager);
}
