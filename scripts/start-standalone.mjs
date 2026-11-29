/**
 * `next build` runs with output: 'standalone', so `next start` is not available.
 * This starts the production server the same way the container does: the standalone
 * bundle needs public/ and .next/static copied next to server.js.
 *
 * Usage: npm start            (PORT defaults to 3000)
 */
import { access, cp, constants } from 'node:fs/promises';
import { spawn } from 'node:child_process';

const exists = async (path) => {
  try {
    await access(path, constants.F_OK);
    return true;
  } catch {
    return false;
  }
};

if (!(await exists('.next/standalone/server.js'))) {
  console.error('No standalone build found. Run `npm run build` first.');
  process.exit(1);
}

if (!(await exists('.next/standalone/public'))) {
  await cp('public', '.next/standalone/public', { recursive: true });
  console.log('copied public/ into the standalone bundle');
}

if (!(await exists('.next/standalone/.next/static'))) {
  await cp('.next/static', '.next/standalone/.next/static', { recursive: true });
  console.log('copied .next/static into the standalone bundle');
}

const env = {
  ...process.env,
  NODE_ENV: 'production',
  PORT: process.env.PORT ?? '3000',
  HOSTNAME: process.env.HOSTNAME ?? '0.0.0.0',
  SITE_URL: process.env.SITE_URL ?? `http://localhost:${process.env.PORT ?? '3000'}`,
};

const child = spawn(process.execPath, ['.next/standalone/server.js'], { stdio: 'inherit', env });
child.on('exit', (code) => process.exit(code ?? 0));
