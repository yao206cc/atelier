/**
 * Screenshots for visual review. Usage: node scripts/shots.mjs [base]
 */
import puppeteer from 'puppeteer-core';
import { chromePath } from './lib/browser.mjs';
import { mkdirSync } from 'node:fs';

const BASE = process.argv[2] ?? process.env.BASE ?? 'http://127.0.0.1:4173';
const CHROME = chromePath();
mkdirSync('shots', { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage();

const captures = [
  { name: 'home-en', path: '/', width: 1440, full: true },
  { name: 'home-zh', path: '/zh', width: 1440, full: true },
  { name: 'gallery-en', path: '/gallery', width: 1440, full: true },
  { name: 'gallery-zh', path: '/zh/gallery', width: 1440, full: true },
  { name: 'shop-en', path: '/shop', width: 1440, full: true },
  { name: 'product-en', path: '/shop/framed-print', width: 1440, full: true },
  { name: 'studio-en', path: '/studio', width: 1440, full: true },
  { name: 'story-en', path: '/our-story', width: 1440, full: true },
  { name: 'home-mobile', path: '/', width: 390, full: true },
  { name: 'home-tablet', path: '/', width: 768, full: true },
  { name: 'studio-mobile', path: '/studio', width: 390, full: true },
];

for (const shot of captures) {
  await page.setViewport({ width: shot.width, height: 1000 });
  await page.goto(`${BASE}${shot.path}`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('html[data-hydrated]', { timeout: 15000 }).catch(() => {});

  // Lazy images never load in a headless full-page capture, so opt them in first.
  await page.evaluate(() => {
    document.querySelectorAll('img[loading="lazy"]').forEach((image) => {
      image.loading = 'eager';
    });
  });

  if (shot.full) {
    // Slow, stepped scroll so scroll-in reveals actually fire before capture.
    await page.evaluate(async () => {
      const step = 600;
      const height = document.body.scrollHeight;
      for (let y = 0; y < height; y += step) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 160));
      }
      window.scrollTo(0, 0);
      await new Promise((resolve) => setTimeout(resolve, 400));
    });
    await page
      .waitForFunction(
        () => Array.from(document.querySelectorAll('.reveal')).every((node) => node.classList.contains('is-visible')),
        { timeout: 8000 },
      )
      .catch(() => {});
  }

  await page
    .evaluate(() =>
      Promise.race([
        Promise.all(
          Array.from(document.images)
            .filter((image) => !image.complete && image.src)
            .map(
              (image) =>
                new Promise((resolve) => {
                  image.addEventListener('load', resolve, { once: true });
                  image.addEventListener('error', resolve, { once: true });
                }),
            ),
        ),
        new Promise((resolve) => setTimeout(resolve, 5000)),
      ]),
    )
    .catch(() => {});

  await new Promise((resolve) => setTimeout(resolve, 500));
  if (shot.full) {
    // Sticky headers are captured at the wrong offset in full-page shots.
    await page.addStyleTag({
      content:
        '.site-header{position:static!important} main{animation:none!important} .reveal{opacity:1!important;transform:none!important;transition:none!important}',
    });
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  await page.screenshot({ path: `shots/${shot.name}.png`, fullPage: shot.full });
  console.log('shot', shot.name);
}

await browser.close();
