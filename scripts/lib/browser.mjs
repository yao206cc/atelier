/**
 * Locates a Chrome executable for the Puppeteer scripts.
 *
 *   CHROME_PATH=/path/to/chrome node scripts/shots.mjs   # explicit
 *   node scripts/shots.mjs                               # platform default
 *
 * Order: $CHROME_PATH, then the usual per-platform install locations. Exits with
 * code 2 and a message naming the variable when nothing is found.
 */
import { existsSync } from 'node:fs';

const DEFAULTS = {
  darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'],
  win32: [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ],
  linux: [
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ],
};

export function chromePath() {
  const candidates = [process.env.CHROME_PATH, ...(DEFAULTS[process.platform] ?? [])].filter(Boolean);
  const found = candidates.find((candidate) => existsSync(candidate));
  if (found) return found;
  console.error(
    'No Chrome executable found. Set CHROME_PATH to a Chrome or Chromium binary and retry.',
  );
  process.exit(2);
}
