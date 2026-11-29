/**
 * Audits the session pages (studio steps, cart with an item, checkout, order)
 * by walking the flow first. Usage: node scripts/audit-flow.mjs [base]
 */
import puppeteer from 'puppeteer-core';
import { auditPage } from './lib/ui-audit.mjs';

const BASE = process.argv[2] ?? 'http://127.0.0.1:4173';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage();

async function settle() {
  await page.waitForNetworkIdle({ idleTime: 400, timeout: 20000 }).catch(() => {});
  await new Promise((resolve) => setTimeout(resolve, 350));
}

async function submit(selector) {
  await page.evaluate((sel) => {
    const form = document.querySelector(sel);
    if (form) form.requestSubmit();
  }, selector);
  await settle();
}

async function report(label, mobile) {
  const issues = await auditPage(page, { mobile });
  if (issues.length === 0) return 0;
  console.log(`\n${label} @${mobile ? 390 : 1440} — ${issues.length}`);
  for (const issue of issues.slice(0, 8)) console.log(`  ${issue.rule}: ${issue.detail}`);
  return issues.length;
}

let total = 0;
for (const width of [1440, 390]) {
  const mobile = width < 500;
  await page.setViewport({ width, height: 900 });

  await page.goto(`${BASE}/studio`, { waitUntil: 'networkidle0' });
  total += await report('studio start', mobile);

  await submit('.start-card');
  total += await report('studio story', mobile);

  await page.type('input[name="title"]', 'Audit piece');
  await page.type('textarea[name="story"]', 'A short story for the audit.');
  await submit('.studio-form');
  total += await report('studio style', mobile);

  await submit('.style-card');
  total += await report('studio options', mobile);

  await submit('.option-card form');
  total += await report('studio refine', mobile);

  await page.goto(`${BASE}/studio/confirm`, { waitUntil: 'networkidle0' });
  await settle();
  total += await report('studio confirm', mobile);

  await page.goto(`${BASE}/shop/framed-print`, { waitUntil: 'networkidle0' });
  await settle();
  total += await report('product with artwork', mobile);

  await submit('.product-form');
  total += await report('cart with item', mobile);

  await page.goto(`${BASE}/checkout`, { waitUntil: 'networkidle0' });
  await settle();
  total += await report('checkout', mobile);
}

await browser.close();
console.log(total === 0 ? '\nSession pages: no checklist violations.' : `\n${total} violation(s) on session pages.`);
process.exit(total === 0 ? 0 : 1);
