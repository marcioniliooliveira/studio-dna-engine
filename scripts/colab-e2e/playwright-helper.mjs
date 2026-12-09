import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(__dirname, "..", "..");
const require = createRequire(path.join(REPO_ROOT, "package.json"));

const pw = require("playwright");
const offload = require("../../src/utils/playwright-offload.js");
offload.installPlaywrightOffloadHook(pw);

export const { chromium } = pw;
export const BASE_URL = (process.env.BASE_URL || "http://127.0.0.1:4173").replace(/\/+$/, "");
export const SITE_DIR = path.resolve(
  process.env.SITE_DIR || path.join(REPO_ROOT, "clientes", "marcionilio-portfolio", "site")
);
export const ARTIFACT_DIR = path.resolve(
  process.env.ARTIFACT_DIR || path.join(REPO_ROOT, "colab-artifacts")
);

fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

export function urlFor(routePath) {
  const clean = routePath.startsWith("/") ? routePath : `/${routePath}`;
  return `${BASE_URL}${clean}`;
}

export async function launchColabBrowser(extraOptions = {}) {
  return chromium.launch({ headless: true, ...extraOptions });
}
