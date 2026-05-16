#!/usr/bin/env node
/**
 * Captures README screenshots at desktop / tablet / mobile widths.
 * Requires a running dev server (or pass BASE_URL) and a Chrome/Chromium binary.
 * Hides scrollbars via --hide-scrollbars (Chrome headless).
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "public", "screenshots");
const BASE_URL = process.env.BASE_URL ?? "http://127.0.0.1:3000";

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);

function findChrome() {
  for (const p of CHROME_CANDIDATES) {
    try {
      fs.accessSync(p, fs.constants.X_OK);
      return p;
    } catch {
      continue;
    }
  }
  return null;
}

const VIEWPORTS = [
  ["home-desktop", 1440, 900],
  ["home-tablet", 834, 1112],
  ["home-mobile", 390, 844],
];

function capture(name, width, height, chrome) {
  const outFile = path.join(OUT_DIR, `${name}.png`);
  const args = [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--hide-scrollbars",
    `--window-size=${width},${height}`,
    "--virtual-time-budget=20000",
    `--screenshot=${outFile}`,
    BASE_URL,
  ];
  const res = spawnSync(chrome, args, {
    encoding: "utf8",
    timeout: 120000,
    stdio: ["ignore", "pipe", "pipe"],
  });
  if (res.error) throw res.error;
  if (res.status !== 0) {
    throw new Error(
      `Chrome exited ${res.status}\nstderr: ${res.stderr?.slice(0, 2000)}`
    );
  }
  if (!fs.existsSync(outFile)) {
    throw new Error(`Screenshot not written: ${outFile}`);
  }
  console.log("ok", name, outFile);
}

const chrome = findChrome();
if (!chrome) {
  console.error(
    "No Chrome/Chromium found. Set CHROME_PATH or install google-chrome / chromium."
  );
  process.exit(1);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
console.log("Chrome:", chrome);
console.log("URL:", BASE_URL);

for (const [name, w, h] of VIEWPORTS) {
  capture(name, w, h, chrome);
}
