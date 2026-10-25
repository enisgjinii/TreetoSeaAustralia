import { chromium } from "playwright-core";
import fs from "node:fs";

const executablePath = "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge";
const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
fs.mkdirSync("public/images", { recursive: true });

const shots = [
  {
    file: "board-fish.jpg",
    query: "board=fish&length=78&timber=natural&fins=twin&surface=satin&view=hero",
  },
  {
    file: "board-splinter.jpg",
    query: "board=splinter&length=86&timber=cedar&fins=thruster&surface=satin&view=hero",
  },
  {
    file: "board-gun.jpg",
    query: "board=gun&length=102&timber=walnut&fins=thruster&surface=gloss&view=hero",
  },
];

for (const shot of shots) {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 1500 },
    deviceScaleFactor: 1,
  });
  page.on("pageerror", (err) => console.log(`[pageerror:${shot.file}] ${err.message}`));
  await page.goto(`http://localhost:3000/capture?${shot.query}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(4500);
  await page.screenshot({ path: `public/images/${shot.file}`, type: "jpeg", quality: 92 });
  console.log(`saved public/images/${shot.file}`);
  await page.close();
}

await browser.close();
