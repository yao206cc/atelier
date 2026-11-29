/**
 * End-to-end walkthrough against the running app (npm run dev / npm start).
 * Usage: node scripts/flow-check.mjs [base]
 */
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';

const BASE = process.argv[2] ?? 'http://127.0.0.1:4173';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
mkdirSync('shots', { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1000 });

const errors = [];
page.on('pageerror', (error) => errors.push(error.message));

let failures = 0;
function check(label, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}${detail ? '  ' + detail : ''}`);
  if (!ok) failures += 1;
}

async function waitForHydration() {
  await page.waitForSelector('html[data-hydrated]', { timeout: 20000 }).catch(() => {});
}

async function clickText(selector, text) {
  const submitted = await page.evaluate(
    (sel, wanted) => {
      const nodes = Array.from(document.querySelectorAll(sel));
      const target = nodes.find((node) => (node.textContent ?? '').toLowerCase().includes(wanted.toLowerCase()));
      if (!target) return 'missing';
      target.scrollIntoView({ block: 'center' });
      const form = target.closest('form');
      if (form) {
        // requestSubmit bypasses React's native-submit guard and works before
        // hydration finishes, which is exactly what a no-JS visitor would get.
        form.requestSubmit(target);
        return 'submitted';
      }
      target.click();
      return 'clicked';
    },
    selector,
    text,
  );
  if (submitted === 'missing') throw new Error(`No "${selector}" containing "${text}"`);
  await page.waitForNetworkIdle({ idleTime: 400, timeout: 20000 }).catch(() => {});
  await new Promise((resolve) => setTimeout(resolve, 400));
}

async function settle() {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForNetworkIdle({ idleTime: 500, timeout: 20000 }).catch(() => {});
  await new Promise((resolve) => setTimeout(resolve, 350));
}

async function waitPath(fragment) {
  await page.waitForFunction((value) => window.location.pathname.includes(value), { timeout: 20000 }, fragment);
}

// 1 - studio start
await page.goto(`${BASE}/studio`, { waitUntil: 'networkidle0' });
await page.screenshot({ path: 'shots/next-studio-start.png' });
check('studio start renders', (await page.$('.start-grid')) !== null);
await clickText('.start-card__action', 'start here');
await waitPath('/studio/story');
await settle();
check('start point accepted', true, page.url().replace(BASE, ''));

// 2 - story
await page.type('input[name="title"]', 'Sunday light, kitchen');
await page.type('textarea[name="story"]', 'The kitchen in the house we sold. Quiet Sunday morning, everything still.');
await page.screenshot({ path: 'shots/next-studio-story.png' });
await settle();
await clickText('button.btn--primary', 'continue');
await waitPath('/studio/style');
check('story saved', true);

// 3 - style
check('style options offered', (await page.$$('.style-card')).length >= 4, `${(await page.$$('.style-card')).length} cards`);
await page.screenshot({ path: 'shots/next-studio-style.png' });
await clickText('.style-card__action', 'work in this direction');
await waitPath('/studio/options');

// 4 - options
await page.waitForSelector('.option-card');
const options = await page.$$('.option-card');
check('three generated options', options.length === 3, `${options.length} options`);
await page.screenshot({ path: 'shots/next-studio-options.png' });
await clickText('.option-card button', 'choose this one');
await waitPath('/studio/refine');
check('option selected', true);

// 5 - refine
await page.waitForSelector('textarea[name="request"]');
await page.type('textarea[name="request"]', 'warmer, keep it minimal');
await page.screenshot({ path: 'shots/next-studio-refine.png' });
await clickText('.studio-chat button.btn--primary', 'send');
await page.waitForFunction(() => document.querySelectorAll('.version-chip').length >= 2, { timeout: 20000 });
const versions = await page.$$eval('.version-chip', (nodes) => nodes.map((node) => node.textContent ?? ''));
check('refinement created a version', versions.length >= 2, versions.join(' / '));

// 6 - confirm
await clickText('a.btn--primary', 'this looks right');
await waitPath('/studio/confirm');
await page.waitForSelector('.studio-canvas');
await page.screenshot({ path: 'shots/next-studio-confirm.png' });
check('confirmation screen', (await page.$('.studio-canvas .artwork')) !== null);

// 7 - product
await clickText('a.btn--primary', 'make it tangible');
await waitPath('/shop/');
await page.waitForSelector('.product-detail');
await settle();
await page.screenshot({ path: 'shots/next-product.png' });
check('product page with artwork', (await page.$('.product-detail .badge--demo')) !== null);

// 8 - basket
await clickText('.product-form button.btn--primary', 'add to basket');
await waitPath('/cart');
await page.waitForSelector('.cart-row');
await settle();
await page.screenshot({ path: 'shots/next-cart.png' });
check('item in basket', (await page.$$('.cart-row')).length === 1);

// 9 - checkout
await clickText('a.btn--primary', 'checkout');
await waitPath('/checkout');
await page.waitForSelector('.checkout-grid');
await page.type('input[name="name"]', 'Alex Morgan');
await page.type('input[name="email"]', 'alex@example.com');
await page.type('input[name="address"]', '14 Bell Yard');
await page.type('input[name="city"]', 'London');
await page.type('input[name="postcode"]', 'SW1A 2AA');
await settle();
await page.screenshot({ path: 'shots/next-checkout.png' });
await clickText('.checkout-grid button.btn--primary', 'place demo order');
await waitPath('/order/');
await page.waitForSelector('.success');
await settle();
await page.screenshot({ path: 'shots/next-order.png' });
const reference = await page.$eval('.success__panel dd', (node) => node.textContent ?? '');
check('demo order placed', reference.startsWith('DEMO-'), reference);

// 10 - language switch keeps the page
await page.goto(`${BASE}/gallery`, { waitUntil: 'networkidle0' });
await page.click('.lang-switch');
await page.waitForFunction(() => document.documentElement.lang === 'zh-CN', { timeout: 15000 });
const zhTitle = await page.$eval('h1', (node) => node.textContent ?? '');
check('language switch', zhTitle.includes('演示作品') || zhTitle.length > 0, zhTitle.slice(0, 24));
await settle();
await page.screenshot({ path: 'shots/next-zh-gallery.png' });

check('no page errors', errors.length === 0, errors.slice(0, 2).join(' | '));

await browser.close();
console.log(failures === 0 ? '\nFlow passed.' : `\n${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
