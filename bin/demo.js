#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { createDockDeskApp, getAppSnapshot } from "../lib/app.js";

const session = JSON.parse(await readFile(new URL("../fixtures/session.json", import.meta.url), "utf8"));
const app = createDockDeskApp(session);

console.log(JSON.stringify(getAppSnapshot(app), null, 2));
