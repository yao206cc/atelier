/**
 * Vendors two design skills into design/skills so they can be read before any
 * visual work. Downloads through the GitHub contents API (raw.githubusercontent
 * is unreachable from this machine).
 *
 *   node scripts/install-design-skills.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const REPOS = [
  { repo: 'anthropics/skills', path: 'skills/frontend-design', name: 'frontend-design' },
  { repo: 'JuanEliasJabib02/ui-design-skill', path: '', name: 'ui-design' },
];

const headers = { 'User-Agent': 'dsh-agent', Accept: 'application/vnd.github+json' };

async function api(apiPath) {
  const response = await fetch(`https://api.github.com/repos/${apiPath}`, { headers });
  if (!response.ok) throw new Error(`${apiPath} -> ${response.status}`);
  return response.json();
}

async function downloadFile(repoPath, destination) {
  const content = await api(repoPath);
  const text = Buffer.from(content.content, 'base64').toString('utf8');
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, text, 'utf8');
  return text.length;
}

async function walk(repo, dirPath, localDir) {
  const entries = await api(`${repo}/contents/${dirPath}`);
  let files = 0;
  for (const entry of entries) {
    if (entry.type === 'dir') {
      files += await walk(repo, entry.path, join(localDir, entry.name));
      continue;
    }
    if (!/\.(md|txt)$/i.test(entry.name)) continue;
    const size = await downloadFile(`${repo}/contents/${entry.path}`, join(localDir, entry.name));
    console.log(`  ${join(localDir, entry.name)} (${size}b)`);
    files += 1;
  }
  return files;
}

for (const skill of REPOS) {
  console.log(`\n${skill.repo}/${skill.path || '.'} -> design/skills/${skill.name}`);
  const files = await walk(skill.repo, skill.path, join('design', 'skills', skill.name));
  console.log(`  ${files} file(s)`);
}
