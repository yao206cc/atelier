/**
 * Layout regression check: no page may scroll horizontally at any breakpoint.
 * Usage: node scripts/responsive-check.mjs [base]
 */
import puppeteer from 'puppeteer-core';
import { chromePath } from './lib/browser.mjs';

const BASE = process.argv[2] ?? process.env.BASE ?? 'http://127.0.0.1:4173';
const CHROME = chromePath();

const WIDTHS = [360, 390, 414, 768, 1024, 1280, 1440, 1920];
const PAGES = [
  '/',
  '/zh',
  '/gallery',
  '/gallery/gal_waited',
  '/zh/gallery',
  '/shop',
  '/shop/framed-print',
  '/zh/shop/framed-print',
  '/studio',
  '/our-story',
  '/cart',
  '/zh/our-story',
];

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage();

let failures = 0;
let checks = 0;

for (const width of WIDTHS) {
  await page.setViewport({ width, height: 900 });
  for (const path of PAGES) {
    await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle0' });
    const result = await page.evaluate(() => {
      const docWidth = document.documentElement.clientWidth;
      const scrollWidth = document.documentElement.scrollWidth;
      let worst = null;
      if (scrollWidth > docWidth + 1) {
        document.querySelectorAll('body *').forEach((node) => {
          const rect = node.getBoundingClientRect();
          if (rect.width === 0) return;

          // Anything inside a scroll container is clipped by it, so it cannot
          // widen the document even when it sits past the viewport edge.
          let parent = node.parentElement;
          while (parent) {
            const style = getComputedStyle(parent);
            if (['hidden', 'clip', 'auto', 'scroll'].includes(style.overflowX)) return;
            parent = parent.parentElement;
          }

          const overflow = rect.right - docWidth;
          if (overflow > 1 && (!worst || overflow > worst.overflow)) {
            worst = {
              overflow: Math.round(overflow),
              label: `${node.tagName.toLowerCase()}.${(typeof node.className === 'string' ? node.className : '').slice(0, 40)}`,
            };
          }
        });
      }
      return { docWidth, scrollWidth, worst };
    });
    checks += 1;
    if (result.scrollWidth > result.docWidth + 1) {
      failures += 1;
      console.log(
        `FAIL ${width}px ${path}: +${result.scrollWidth - result.docWidth}px ${result.worst ? `(${result.worst.label} +${result.worst.overflow}px)` : ''}`,
      );
    }
  }
}

await browser.close();
console.log(failures === 0 ? `\nNo horizontal overflow: ${checks} page/breakpoint combinations.` : `\n${failures}/${checks} overflow.`);
process.exit(failures === 0 ? 0 : 1);
