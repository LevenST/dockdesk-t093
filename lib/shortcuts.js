const SHORTCUTS = {
  "Meta+S": "save",
  "Control+S": "save",
  "Meta+W": "close-tab",
  "Control+W": "close-tab",
  "Meta+Shift+W": "close-window",
  "Control+Shift+W": "close-window",
  "Meta+`": "focus-next-window"
};

const TEXT_INPUT_ROLES = new Set(["text-input", "textarea", "editor", "input"]);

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
  const command = commandFromKeyEvent(event);
  if (!command) {
    return false;
  }
  if (isTextInputTarget(event) && !isGlobalAccelerator(event)) {
    return false;
  }
  return true;
}

function isTextInputTarget(event) {
  if (!event || typeof event.targetRole !== "string") {
    return false;
  }
  return TEXT_INPUT_ROLES.has(event.targetRole);
}

function isGlobalAccelerator(event) {
  if (event.shiftKey) {
    return true;
  }
  if (typeof event.key === "string" && event.key.length > 1) {
    return true;
  }
  if (event.key === "`") {
    return true;
  }
  return false;
}

function normalizeKey(key) {
  if (key.length === 1) {
    return key.toUpperCase();
  }
  return key;
}
