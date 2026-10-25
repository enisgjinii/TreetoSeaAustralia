import { chromium } from "playwright-core";
import fs from "node:fs";

const executablePath = "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge";
const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
});
const errors = [];
page.on("console", (msg) => {
  if (msg.type() === "error" || msg.type() === "warning")
    console.log(`[console:${msg.type()}] ${msg.text()}`);
  if (msg.type() === "error") errors.push(msg.text());
});
page.on("pageerror", (err) => {
  console.log(`[pageerror] ${err.message}`);
  errors.push(err.message);
});
page.on("response", (response) => {
  if (response.status() >= 400) console.log(`[http ${response.status()}] ${response.url()}`);
});
await page.goto(
  "http://localhost:3000/?board=fish&length=78&timber=natural&fins=twin&surface=satin&view=hero",
  {
    waitUntil: "networkidle",
  },
);
await page.waitForTimeout(5000);
fs.mkdirSync("qa", { recursive: true });
await page.screenshot({ path: "qa/desktop-hero.png", fullPage: false });
const stage = await page.locator(".stage-frame").boundingBox();
if (stage) {
  await page.screenshot({ path: "qa/stage.png", clip: stage });
}
console.log("stage", stage);
console.log("errors", errors.length, errors.slice(0, 6));
await browser.close();
