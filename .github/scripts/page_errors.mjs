// Opens the main pages of jointradeversity.com like a visitor (PC + phone) and reports script errors.
// Run by .github/workflows/site-check.yml after each publish. Appends problems to problems.md.
// Env: SITE (default the live site), CHROME_PATH (optional, to use an installed Chrome).
import { chromium } from "playwright";
import fs from "fs";

const SITE = (process.env.SITE || "https://jointradeversity.com").replace(/\/$/, "");
const PAGES = ["/", "/welcome.html", "/support.html", "/risk-calculator.html", "/consistency-rule.html",
  "/prop-firm-coupons.html", "/links", "/reset-password.html", "/cerebra/", "/cerebra/app.html", "/cerebra/login.html"];
const SIZES = [["PC", { width: 1366, height: 850 }], ["phone", { width: 390, height: 844 }]];

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
async function visit(path, size) {
  const ctx = await browser.newContext({ viewport: size, isMobile: size.width < 500 });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", e => errs.push(String(e && e.message || e).split("\n")[0].slice(0, 160)));
  try {
    await page.goto(SITE + path, { waitUntil: "load", timeout: 45000 });
    await page.waitForTimeout(3000);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2);
    if (wide && size.width < 500) errs.push("the page scrolls sideways on a phone");
  } catch (e) { errs.push("did not load: " + String(e.message || e).split("\n")[0].slice(0, 120)); }
  await ctx.close();
  return errs;
}
const problems = [];
let checked = 0;
for (const path of PAGES) for (const [label, size] of SIZES) {
  let errs = await visit(path, size);
  for (let i = 0; i < 2 && errs.length; i++) { await new Promise(r => setTimeout(r, 5000)); errs = await visit(path, size); } // 2 more tries, so a slow network doesn't raise a false alarm
  checked++;
  if (errs.length) problems.push(`- **Page error** (${label}): ${SITE}${path}: ${[...new Set(errs)].slice(0, 3).join(" | ")}`);
}
await browser.close();
if (problems.length) fs.appendFileSync("problems.md", problems.join("\n") + "\n");
console.log(`${checked} page visits, ${problems.length} with errors`);
problems.forEach(p => console.log(p));
