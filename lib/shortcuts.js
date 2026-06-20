const SHORTCUTS = {
  "Meta+S": "save",
  "Control+S": "save",
  "Meta+W": "close-tab",
  "Control+W": "close-tab",
  "Meta+Shift+W": "close-window",
  "Control+Shift+W": "close-window",
  "Meta+`": "focus-next-window"
};

export function commandFromKeyEvent(event) {
  const parts = [];
  if (event.metaKey) {
    parts.push("Meta");
  }
  if (event.ctrlKey) {
    parts.push("Control");
  }
  if (event.shiftKey) {
    parts.push("Shift");
  }
  parts.push(normalizeKey(event.key));
  return SHORTCUTS[parts.join("+")] ?? null;
}

export function shouldHandleShortcut(event) {
  if (event.targetRole === "text-input") {
    return false;
  }
  return Boolean(commandFromKeyEvent(event));
}

function normalizeKey(key) {
  if (key.length === 1) {
    return key.toUpperCase();
  }
  return key;
}
