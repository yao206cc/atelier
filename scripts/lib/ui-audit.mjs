/**
 * Shared in-page audit used by audit-ui and audit-flow.
 * Returns a list of { rule, detail } findings for the current document.
 */
export async function auditPage(page, { mobile = false } = {}) {
  return page.evaluate((isMobile) => {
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

    document.querySelectorAll('body *').forEach((node) => {
      const style = getComputedStyle(node);
      if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) return;
      if (node.closest('.visually-hidden')) return;
      const rect = node.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const size = parseFloat(style.fontSize);
      const text = Array.from(node.childNodes)
        .filter((child) => child.nodeType === 3)
        .map((child) => child.textContent.trim())
        .join(' ');

      if (text && size < 12) issues.push({ rule: 'text<12px', detail: `${size}px "${text.slice(0, 24)}"` });

      if (text) {
        const fg = parse(style.color);
        if (fg) {
          const ratio = contrast(fg, backgroundOf(node));
          const large = size >= 18.66 || (size >= 14 && parseInt(style.fontWeight, 10) >= 700);
          if (ratio < (large ? 3 : 4.5)) issues.push({ rule: 'contrast', detail: `${ratio.toFixed(2)} "${text.slice(0, 26)}"` });
        }
      }

      const tag = node.tagName.toLowerCase();
      if (!['a', 'button', 'input', 'select', 'textarea', 'summary'].includes(tag)) return;
      if (tag === 'input' && (style.display === 'none' || node.type === 'hidden')) return;

      if (tag === 'button' && rect.height < 40) {
        issues.push({ rule: 'button<40', detail: `${Math.round(rect.height)}px "${(node.textContent ?? '').trim().slice(0, 20)}"` });
      }

      const inlineLink = tag === 'a' && style.display === 'inline' && !node.closest('nav, header, footer');
      if (isMobile && !inlineLink && (rect.width < 44 || rect.height < 44)) {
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
      if (['hidden', 'submit', 'radio', 'checkbox'].includes(field.type)) return;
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
      if (previous && level > previous + 1) issues.push({ rule: 'heading-skip', detail: `h${previous} -> h${level}` });
      previous = level;
    });

    return issues.map((issue) => ({ ...issue, detail: issue.detail.slice(0, 90) }));
  }, mobile);
}
