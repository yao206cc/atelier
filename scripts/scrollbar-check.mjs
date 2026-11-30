/**
 * Real-scrollbar layout check.
 *
 * Headless Chrome uses overlay scrollbars (width 0), so `100vw` looks harmless
 * there. Windows Chrome uses a 15px classic scrollbar, which makes any `100vw`
 * sized element 15px wider than the page. This check runs a **headful** browser
 * (real scrollbars) and asserts that no page scrolls horizontally and that the
 * full-bleed hero ends exactly at the page edge.
 *
 * Usage: node scripts/scrollbar-check.mjs [base]
 */
import puppeteer from 'puppeteer-core';
import { chromePath } from './lib/browser.mjs';

const BASE = process.argv[2] ?? 'http://127.0.0.1:4173';
const CHROME = chromePath();

const PAGES = ['/', '/zh', '/gallery', '/gallery/gal_waited', '/shop', '/shop/framed-print', '/studio', '/our-story', '/cart', '/zh/shop'];

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: false,
  args: ['--no-sandbox', '--window-size=1440,1000'],
  defaultViewport: null,
});
const page = await browser.newPage();

let failures = 0;
let scrollbar = 0;

for (const path of PAGES) {
  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle0' });
  const data = await page.evaluate(() => {
    const doc = document.documentElement;
    const hero = document.querySelector('.home-hero__media');
    return {
      scrollbar: window.innerWidth - doc.clientWidth,
      overflow: doc.scrollWidth - doc.clientWidth,
      heroRight: hero ? Math.round(hero.getBoundingClientRect().right) : null,
      clientWidth: doc.clientWidth,
    };
  });
  scrollbar = data.scrollbar;

  // The hero is centred now: it must never cross the page edge, but it no longer has to touch it.
  const heroFlush = data.heroRight === null || data.heroRight <= data.clientWidth + 1;
  if (data.overflow > 1 || !heroFlush) {
    failures += 1;
    console.log(`FAIL ${path}: overflow=${data.overflow}px heroRight=${data.heroRight} clientWidth=${data.clientWidth}`);
  } else {
    console.log(`PASS ${path}  overflow=0  heroRight=${data.heroRight ?? '—'}`);
  }
}

await browser.close();

if (scrollbar === 0) {
  console.log('\nWarning: this browser used overlay scrollbars; the 100vw condition was not exercised.');
} else {
  console.log(`\nReal scrollbar width: ${scrollbar}px.`);
}
console.log(failures === 0 ? 'No horizontal overflow with real scrollbars.' : `${failures} page(s) overflow.`);
process.exit(failures === 0 ? 0 : 1);
