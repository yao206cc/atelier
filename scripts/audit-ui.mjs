/**
 * UI audit against design/skills/ui-design/references/checklist.md.
 * Usage: node scripts/audit-ui.mjs [base]
 *
 * Reports, per page: horizontal overflow, text under 12px, buttons under 40px,
 * touch targets under 44px, images without alt, unlabeled fields, heading order,
 * and text/background pairs below WCAG AA.
 */
import puppeteer from 'puppeteer-core';
import { chromePath } from './lib/browser.mjs';

const BASE = process.argv[2] ?? 'http://127.0.0.1:4173';
const CHROME = chromePath();

const PAGES = [
  ['/', 'home'],
  ['/galery-typo', '404'],
  ['/gallery', 'gallery'],
  ['/gallery/gal_waited', 'gallery detail'],
  ['/shop', 'shop'],
  ['/shop/framed-print', 'product'],
  ['/studio', 'studio start'],
  ['/our-story', 'story'],
  ['/cart', 'cart empty'],
  ['/zh', 'home zh'],
  ['/zh/shop/framed-print', 'product zh'],
];

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage();

async function audit(path, label, width) {
  await page.setViewport({ width, height: 900 });
  const response = await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle0' });
  const expected404 = path === '/galery-typo';
  if (!response || response.status() >= (expected404 ? 500 : 400)) {
    return [{ rule: 'status', detail: `${response?.status()} for ${path}` }];
  }
  await new Promise((resolve) => setTimeout(resolve, 300));

  return page.evaluate((mobile) => {
    const issues = [];
    const viewport = document.documentElement.clientWidth;

    if (document.documentElement.scrollWidth > viewport + 1) {
      issues.push({ rule: 'overflow', detail: `+${document.documentElement.scrollWidth - viewport}px` });
    }

    const bodySize = parseFloat(getComputedStyle(document.body).fontSize);
    if (bodySize < 16) issues.push({ rule: 'body-size', detail: `${bodySize}px` });

    const parse = (value) => {
      const match = value.match(/rgba?\(([^)]+)\)/);
      if (!match) return null;
      const parts = match[1].split(',').map((part) => parseFloat(part));
      return { r: parts[0], g: parts[1], b: parts[2], a: parts[3] ?? 1 };
    };

    const backgroundOf = (node) => {
      let current = node;
      const stack = [];
      while (current) {
        const color = parse(getComputedStyle(current).backgroundColor);
        if (color && color.a > 0) {
          stack.push(color);
          if (color.a >= 0.99) break;
        }
        current = current.parentElement;
      }
      let base = { r: 255, g: 255, b: 255, a: 1 };
      for (let i = stack.length - 1; i >= 0; i -= 1) {
        const layer = stack[i];
        base = {
          r: layer.r * layer.a + base.r * (1 - layer.a),
          g: layer.g * layer.a + base.g * (1 - layer.a),
          b: layer.b * layer.a + base.b * (1 - layer.a),
          a: 1,
        };
      }
      return base;
    };

    const luminance = ({ r, g, b }) => {
      const channel = (value) => {
        const s = value / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
    };

    const contrast = (fg, bg) => {
      const l1 = luminance(fg);
      const l2 = luminance(bg);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    };

    const hasText = (node) => (node.textContent ?? '').trim().length > 0;

    document.querySelectorAll('body *').forEach((node) => {
      const style = getComputedStyle(node);
      if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) return;
      const rect = node.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const size = parseFloat(style.fontSize);
      const text = Array.from(node.childNodes)
        .filter((child) => child.nodeType === 3)
        .map((child) => child.textContent.trim())
        .join(' ');

      if (node.closest('.visually-hidden')) return;
      if (text && size < 12) {
        issues.push({ rule: 'text<12px', detail: `${size}px "${text.slice(0, 24)}"` });
      }

      if (text) {
        const fg = parse(style.color);
        if (fg) {
          const bg = backgroundOf(node);
          const ratio = contrast(fg, bg);
          const large = size >= 18.66 || (size >= 14 && parseInt(style.fontWeight, 10) >= 700);
          if (ratio < (large ? 3 : 4.5)) {
            issues.push({ rule: 'contrast', detail: `${ratio.toFixed(2)} "${text.slice(0, 26)}"` });
          }
        }
      }

      const tag = node.tagName.toLowerCase();
      const isControl = ['a', 'button', 'input', 'select', 'textarea', 'summary'].includes(tag);
      if (!isControl) return;
      if (tag === 'input' && style.display === 'none') return;

      if (tag === 'img') return;

      if (tag === 'button' && rect.height < 40) {
        issues.push({ rule: 'button<40', detail: `${Math.round(rect.height)}px "${(node.textContent ?? '').trim().slice(0, 20)}"` });
      }

      const inlineLink = tag === 'a' && style.display === 'inline' && !node.closest('nav, header, footer');
      if (mobile && !inlineLink && (rect.width < 44 || rect.height < 44)) {
        issues.push({
          rule: 'target<44',
          detail: `${tag} ${Math.round(rect.width)}×${Math.round(rect.height)} "${(node.textContent ?? node.value ?? '').trim().slice(0, 18)}"`,
        });
      }
    });

    document.querySelectorAll('img').forEach((img) => {
      if (!img.hasAttribute('alt')) issues.push({ rule: 'img-alt', detail: img.currentSrc || img.src });
    });

    document.querySelectorAll('input, select, textarea').forEach((field) => {
      if (field.type === 'hidden' || field.type === 'submit' || field.type === 'radio' || field.type === 'checkbox') return;
      const id = field.getAttribute('id');
      const labelled =
        field.getAttribute('aria-label') ||
        field.getAttribute('aria-labelledby') ||
        field.closest('label') ||
        (id && document.querySelector(`label[for="${id}"]`));
      if (!labelled) issues.push({ rule: 'label', detail: `${field.tagName.toLowerCase()} name=${field.getAttribute('name')}` });
    });

    const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));
    const h1s = headings.filter((node) => node.tagName === 'H1');
    if (h1s.length !== 1) issues.push({ rule: 'h1-count', detail: String(h1s.length) });
    let previous = 0;
    headings.forEach((node) => {
      const level = parseInt(node.tagName.slice(1), 10);
      if (previous && level > previous + 1) {
        issues.push({ rule: 'heading-skip', detail: `h${previous} -> h${level}` });
      }
      previous = level;
    });

    return issues.map((issue) => ({ ...issue, detail: issue.detail.slice(0, 90) }));
  }, width < 500);
}

let total = 0;
for (const [path, label] of PAGES) {
  for (const width of [1440, 390]) {
    const issues = await audit(path, label, width);
    if (issues.length === 0) continue;
    total += issues.length;
    console.log(`\n${label} (${path}) @${width} — ${issues.length}`);
    for (const issue of issues.slice(0, 8)) console.log(`  ${issue.rule}: ${issue.detail}`);
    if (issues.length > 8) console.log(`  … ${issues.length - 8} more`);
  }
}

await browser.close();
console.log(total === 0 ? '\nNo checklist violations found.' : `\n${total} violation(s).`);
process.exit(total === 0 ? 0 : 1);
