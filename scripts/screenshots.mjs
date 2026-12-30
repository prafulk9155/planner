// Takes README screenshots of a running planner with demo data.
// Usage: BASE_URL=http://localhost:3000 node scripts/screenshots.mjs
import { chromium, devices } from "playwright";
import { mkdir } from "node:fs/promises";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const OUT = "docs/screenshots";
const FAKE_NOW = new Date("2027-01-18T10:30:00+05:30");

const desktop = ["today", "finances", "calendar", "health", "goals", "content", "vision", "dots", "reset", "settings"];
const mobile = ["today", "finances", "calendar", "dots"];

async function shoot(context, names, suffix, fullPage) {
  const page = await context.newPage();
  await page.clock.setFixedTime(FAKE_NOW);
  for (const name of names) {
    await page.goto(`${BASE}/${name}`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    // full-page shots: let the background cover the whole page; hide the Next.js dev badge
    await page.addStyleTag({ content: ".app{position:relative}.backdrop{position:absolute!important;inset:0!important}body{overflow-x:hidden}nextjs-portal{display:none!important}" });
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${OUT}/${name}-${suffix}.png`, fullPage });
    console.log("saved", name, suffix);
  }
  await page.close();
}

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const dctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, timezoneId: "Asia/Kolkata", locale: "en-IN" });
await shoot(dctx, desktop, "desktop", true);
const mctx = await browser.newContext({ ...devices["iPhone 13"], timezoneId: "Asia/Kolkata", locale: "en-IN" });
await shoot(mctx, mobile, "mobile", false);
await browser.close();
