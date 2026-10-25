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
  if (msg.type() === "error") console.log(`[console:error] ${msg.text()}`);
  if (msg.type() === "error") errors.push(msg.text());
});
page.on("pageerror", (err) => {
  console.log(`[pageerror] ${err.message}`);
  errors.push(err.message);
});
await page.goto(
  "http://localhost:3000/?board=fish&length=78&timber=natural&fins=twin&surface=satin&view=hero",
  {
    waitUntil: "networkidle",
  },
);
await page.waitForTimeout(4000);
fs.mkdirSync("qa", { recursive: true });
await page.screenshot({ path: "qa/desktop-hero.png", fullPage: false });
const panel = page.locator(".stage-panel");
const box = await panel.boundingBox();
if (box) await page.screenshot({ path: "qa/panel.png", clip: box });
const scroller = page.locator(".stage-panel .hide-scrollbar");
const metrics = await scroller.evaluate((el) => ({
  scrollHeight: el.scrollHeight,
  clientHeight: el.clientHeight,
}));
const compareBox = await page.getByText("Compare", { exact: true }).first().boundingBox();
const swatch = await page
  .locator(".stage-panel [aria-label='Natural Timber'] span span")
  .first()
  .evaluate((el) => getComputedStyle(el).backgroundImage);
if (swatch?.startsWith("url(")) {
  const data = swatch.slice(5, -2);
  const base64 = data.split(",")[1];
  fs.writeFileSync("qa/swatch-natural.jpg", Buffer.from(base64, "base64"));
}
console.log("panel", box, "scroll", metrics, "compare", compareBox);
console.log("errors", errors.length, errors.slice(0, 6));
await browser.close();
