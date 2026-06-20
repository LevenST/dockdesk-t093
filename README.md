# DockDesk T093

DockDesk is a native Node.js ESM benchmark repository that models the state layer of a desktop GUI application. It includes separate modules for windows, menus, keyboard shortcuts, recent files, persistence, and the app orchestration layer.

This repository is intentionally seeded with defects for T093. The task is to fix the desktop-app behavior while preserving the existing public API and module boundaries.

## Commands

```bash
npm test
npm start
```

## Module Map

- `lib/app.js` wires the app state, menu, shortcut handling, close flow, and persistence.
- `lib/windowManager.js` owns windows, tabs, dirty state, and layout restoration.
- `lib/menu.js` derives menu enabled/disabled state from the active window.
- `lib/shortcuts.js` maps keyboard events to app commands.
- `lib/recentFiles.js` maintains the recent file list.
- `lib/persistence.js` serializes and restores layouts.

## Verification Status

The starter repository is expected to have failing tests before the bug fix is implemented. Baseline verification:

- `npm start` succeeds and prints the current session snapshot.
- `npm test` executes successfully but currently reports 0/6 passing because the seeded GUI state bugs are still present.

Run `npm test` after applying a fix.
