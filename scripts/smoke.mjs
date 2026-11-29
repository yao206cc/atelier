/**
 * HTTP smoke test against a running server.
 * Usage: node scripts/smoke.mjs [base]
 */
const BASE = process.argv[2] ?? process.env.BASE ?? 'http://127.0.0.1:4173';

let failures = 0;
function check(label, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}${detail ? '  ' + detail : ''}`);
  if (!ok) failures += 1;
}

async function get(path) {
  const response = await fetch(`${BASE}${path}`, { redirect: 'manual' });
  const body = await response.text();
  return { status: response.status, body, location: response.headers.get('location') };
}

function hasLang(html, lang) {
  return html.includes(`<html lang="${lang}"`);
}

const PAGES = [
  ['/', 'en-GB', 'Your memories'],
  ['/gallery', 'en-GB', 'gallery-card'],
  ['/gallery/gal_waited', 'en-GB', 'demo case'],
  ['/shop', 'en-GB', 'Framed Print'],
  ['/shop/framed-print', 'en-GB', 'Framed Print'],
  ['/studio', 'en-GB', 'Start here'],
  ['/our-story', 'en-GB', 'Why we started'],
  ['/zh', 'zh-CN', '你的记忆'],
  ['/zh/gallery', 'zh-CN', '演示作品'],
  ['/zh/shop/framed-print', 'zh-CN', '装裱艺术版画'],
  ['/zh/studio', 'zh-CN', '从这里开始'],
];

console.log(`Smoke test against ${BASE}`);
for (const [path, lang, marker] of PAGES) {
  const { status, body } = await get(path);
  check(`${path} status`, status === 200, String(status));
  check(`${path} lang`, hasLang(body, lang), lang);
  check(`${path} content`, body.includes(marker), marker);

  if (path === '/' || path === '/zh') {
    const canonical = body.match(/rel="canonical" href="([^"]+)"/)?.[1] ?? '';
    const alternates = [...body.matchAll(/hreflang="([^"]+)"/gi)].map((match) => match[1].toLowerCase());
    const expected = path === '/' ? '' : '/zh';
    check(`${path} canonical`, canonical.replace(/\/$/, '').endsWith(expected), canonical);
    check(`${path} hreflang`, ['en-gb', 'zh-cn', 'x-default'].every((tag) => alternates.includes(tag)), alternates.join(','));
  }
}

const api = await get('/api/catalog?lang=zh');
const payload = JSON.parse(api.body);
check('/api/catalog', api.status === 200 && payload.products.length >= 6 && payload.demo === true);

const health = await get('/api/health');
check('/api/health', health.status === 200 && JSON.parse(health.body).status === 'ok');

const missing = await get('/this-page-does-not-exist');
check('404 page', missing.status === 404, String(missing.status));

const storyRedirect = await get('/studio/story');
check('studio guard redirect', storyRedirect.status === 307 && storyRedirect.location === '/studio', storyRedirect.location ?? '');

console.log(failures === 0 ? '\nSmoke passed.' : `\n${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
