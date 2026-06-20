import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import {
  closeApplication,
  createDockDeskApp,
  dispatchCommand,
  getAppSnapshot,
  handleKeyEvent
} from "../lib/app.js";
import { createMenuState } from "../lib/menu.js";
import { restoreSession } from "../lib/persistence.js";
import { restoreWindowBounds } from "../lib/windowManager.js";

const fixture = JSON.parse(await readFile(new URL("../fixtures/session.json", import.meta.url), "utf8"));

test("saving an active dirty tab refreshes menu state and recent files without duplicates", () => {
  const app = createDockDeskApp(fixture);
  app.manager.activeWindowId = "main";
  app.manager.windows[0].activeTabId = "runbook";
  app.menuState = createMenuState(app.manager);

  dispatchCommand(app, "save");

  assert.equal(app.manager.windows[0].tabs.find((tab) => tab.id === "runbook").dirty, false);
  assert.equal(app.menuState.file.save, false);
  assert.equal(app.recentFiles[0], "/desk/runbook.md");

  dispatchCommand(app, "save");

  assert.equal(app.recentFiles.filter((filePath) => filePath === "/desk/runbook.md").length, 1);
});

test("shortcut handling ignores printable editor input but handles application accelerators", () => {
  const app = createDockDeskApp(fixture);

  const typed = handleKeyEvent(app, {
    key: "s",
    metaKey: true,
    ctrlKey: false,
    shiftKey: false,
    targetRole: "text-input"
  });
  assert.deepEqual(typed, { handled: false, command: null });

  const command = handleKeyEvent(app, {
    key: "w",
    metaKey: true,
    ctrlKey: false,
    shiftKey: false,
    targetRole: "application"
  });
  assert.deepEqual(command, { handled: true, command: "close-tab" });
});

test("closing a dirty tab is blocked unless the caller explicitly discards changes", () => {
  const app = createDockDeskApp(fixture);
  app.manager.activeWindowId = "main";
  app.manager.windows[0].activeTabId = "runbook";

  dispatchCommand(app, "close-tab");

  assert.equal(app.manager.windows[0].tabs.some((tab) => tab.id === "runbook"), true);

  dispatchCommand(app, "close-tab", { discardUnsaved: true });

  assert.equal(app.manager.windows[0].tabs.some((tab) => tab.id === "runbook"), false);
});

test("application close reports dirty tabs and does not persist a final snapshot when blocked", () => {
  const app = createDockDeskApp(fixture);
  const result = closeApplication(app, new Date("2026-05-04T09:30:00.000Z"));

  assert.equal(result.canClose, false);
  assert.deepEqual(result.dirtyTabs, [{ windowId: "main", tabId: "runbook" }]);
  assert.equal(result.snapshot, null);
});

test("restored offscreen bounds are clamped inside an available display", () => {
  const displays = [{ id: "built-in", x: 0, y: 0, width: 1440, height: 900 }];
  const bounds = restoreWindowBounds({ displayId: "missing", x: 2200, y: -120, width: 900, height: 700 }, displays);

  assert.deepEqual(bounds, { x: 540, y: 0, width: 900, height: 700 });
});

test("restoring a saved session keeps the active window and display-safe bounds", () => {
  const app = createDockDeskApp(fixture);
  app.manager.activeWindowId = "detached";

  const snapshot = getAppSnapshot(app);
  snapshot.windows[1].bounds = { displayId: "missing", x: 2500, y: 30, width: 860, height: 600 };

  const restored = restoreSession(snapshot, [{ id: "built-in", x: 0, y: 0, width: 1440, height: 900 }]);

  assert.equal(restored.activeWindowId, "detached");
  assert.deepEqual(restored.windows[1].bounds, { x: 580, y: 30, width: 860, height: 600 });
});
