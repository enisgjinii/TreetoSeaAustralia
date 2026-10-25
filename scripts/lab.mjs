import { chromium } from "playwright-core";
import fs from "node:fs";

const executablePath = "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge";
const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
});
page.on("console", (msg) => console.log(`[console:${msg.type()}] ${msg.text()}`));
page.on("pageerror", (err) => console.log(`[pageerror] ${err.message}`));
await page.goto("http://localhost:3000/model-lab", { waitUntil: "networkidle" });
await page.waitForTimeout(3500);
fs.mkdirSync("qa", { recursive: true });
await page.screenshot({ path: "qa/model-lab.png", fullPage: false });
console.log("saved qa/model-lab.png");
await browser.close();
