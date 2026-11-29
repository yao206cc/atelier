/**
 * Pre-push guard: scans tracked files for credentials that must never reach
 * GitHub. Run after `git add`, before committing.
 *
 *   node scripts/check-secrets.mjs
 */
import { execFileSync } from 'node:child_process';
import { readFile, stat } from 'node:fs/promises';

const BLOCKED_FILES = [
  /(^|\/)\.env$/,
  /\.env\.(?!example$)/,
  /\.(pem|key|p12|pfx)$/i,
  /(^|\/)id_(rsa|ed25519)/,
  /(^|\/)credentials(\.json)?$/i,
];

const CONTENT_RULES = [
  { name: 'private key block', pattern: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/ },
  { name: 'GitHub token', pattern: /\b(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,})\b/ },
  { name: 'Tencent SecretId', pattern: /\bAKID[0-9A-Za-z]{13,}\b/ },
  { name: 'OpenAI-style key', pattern: /\bsk-[A-Za-z0-9]{24,}\b/ },
  { name: 'AWS access key', pattern: /\bAKIA[0-9A-Z]{16}\b/ },
  {
    name: 'hardcoded password',
    pattern: /(?:password|passwd|secret|token)\s*[:=]\s*['"]([^'"\n]{8,})['"]/i,
    // Placeholders and environment lookups are fine.
    allow: (match) => /\$\{|process\.env|<|example|placeholder|change-?me/i.test(match[1]),
  },
];

function trackedFiles() {
  try {
    return execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
      .split('\0')
      .filter(Boolean);
  } catch {
    console.error('Not a git repository (or git is unavailable).');
    process.exit(2);
  }
}

const findings = [];

for (const file of trackedFiles()) {
  if (BLOCKED_FILES.some((pattern) => pattern.test(file))) {
    findings.push({ file, reason: 'file type is never committed' });
    continue;
  }

  let info;
  try {
    info = await stat(file);
  } catch {
    continue;
  }
  if (!info.isFile() || info.size > 512 * 1024) continue;
  if (/\.(png|jpe?g|webp|gif|woff2?|ico|pdf)$/i.test(file)) continue;

  const text = await readFile(file, 'utf8').catch(() => '');
  for (const rule of CONTENT_RULES) {
    const match = text.match(rule.pattern);
    if (!match) continue;
    if (rule.allow && rule.allow(match)) continue;
    findings.push({ file, reason: rule.name });
  }
}

if (findings.length === 0) {
  console.log(`check-secrets: ${trackedFiles().length} tracked files, no credentials found.`);
  process.exit(0);
}

console.error('check-secrets: refusing to publish the following:');
for (const finding of findings) console.error(`  ${finding.file} — ${finding.reason}`);
process.exit(1);
