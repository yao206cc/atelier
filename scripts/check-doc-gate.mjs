/**
 * Docs-first gate. Run by `.githooks/pre-commit` after `git add`, before committing.
 *
 *   node scripts/check-doc-gate.mjs                 # inspects the staged changes
 *   node scripts/check-doc-gate.mjs --files a b c   # dry run on an explicit list
 *
 * Two rules, both scoped to the lines a commit adds (existing code never blocks):
 *
 *   1. A commit that touches a design surface (`src/styles`, `src/components`,
 *      page/layout files under `src/app`) must also change `docs/` or `design/`,
 *      so the written spec moves with the UI.
 *   2. No new colour literals outside the token files: no hex in TSX (the
 *      `theme-color` meta is the one exception) and none in stylesheets other
 *      than the token sources.
 *
 * Escape hatch, for a change that genuinely has no spec: `DOC_GATE_SKIP="why" git commit`.
 * The reason is printed and must be repeated in the commit message.
 *
 * Policy: docs/DEVELOPMENT-CONVENTIONS.md.
 */
import { execFileSync } from 'node:child_process';

const DESIGN_SURFACE = [/^src\/styles\//, /^src\/components\//, /^src\/app\/.*\.tsx$/];
const DOC_SURFACE = [/^docs\//, /^design\//];
const TOKEN_FILES = new Set(['src/styles/tokens.css']);
/** 6/8 digits in TSX; 3/4 digits only in stylesheets, where `#fff` is a colour, not an anchor. */
const HEX = /#[0-9a-fA-F]{6,8}\b/;
const HEX_CSS = /#[0-9a-fA-F]{3,8}\b/;
const TSX_HEX_ALLOW = [/<meta[^>]*name="theme-color"/];

function git(args) {
  // A commit that vendors a skill or a font easily produces a multi-megabyte
  // diff; the default 1 MB buffer throws and would be misreported below.
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
}

function staged() {
  const files = git(['diff', '--cached', '--name-only', '--diff-filter=ACMRD', '-z'])
    .split('\0')
    .filter(Boolean);
  const diff = git(['diff', '--cached', '--unified=0', '--diff-filter=ACMR', '--no-color']).split('\n');
  return { files, diff };
}

function evaluate({ files, diff }) {
  const problems = [];

  if (files.some((file) => DESIGN_SURFACE.some((pattern) => pattern.test(file)))) {
    const movesDocs = files.some((file) => DOC_SURFACE.some((pattern) => pattern.test(file)));
    if (!movesDocs) {
      problems.push(
        'This commit changes a design surface but no file under docs/ or design/.',
        'Write or update the spec first, stage it with the change, or commit with',
        'DOC_GATE_SKIP="<reason>" if the change truly has no spec.',
      );
    }
  }

  let currentFile = null;
  for (const line of diff) {
    if (line.startsWith('diff --git')) {
      currentFile = line.split(' b/')[1]?.trim() ?? null;
      continue;
    }
    if (!line.startsWith('+') || line.startsWith('+++')) continue;
    const isTsx = currentFile.endsWith('.tsx');
    const isSheet = currentFile.startsWith('src/styles/') && currentFile.endsWith('.css');
    if (!currentFile || !line.slice(1).match(isSheet ? HEX_CSS : HEX)) continue;
    if (!isTsx && !isSheet) continue;
    if (isTsx && TSX_HEX_ALLOW.some((pattern) => pattern.test(line))) continue;
    if (isSheet && TOKEN_FILES.has(currentFile)) continue;
    problems.push(`${currentFile}: colour literal outside the token files: ${line.slice(1).trim()}`);
  }

  if (problems.length > 0) problems.push('See docs/DEVELOPMENT-CONVENTIONS.md › Docs-first gate.');
  return problems;
}

function main() {
  const skip = process.env.DOC_GATE_SKIP?.trim();
  if (skip) {
    console.log(`check-doc-gate: skipped — ${skip}. Repeat this reason in the commit message.`);
    return;
  }

  let input;
  const flag = process.argv.indexOf('--files');
  if (flag !== -1) {
    // Dry run: every listed file counts as changed; only rule 1 can be checked this way.
    input = { files: process.argv.slice(flag + 1).filter(Boolean), diff: [] };
  } else {
    try {
      input = staged();
    } catch (error) {
      console.error(`check-doc-gate: could not read the staged changes (${error.message}).`);
      console.error('Run inside a git repository with git on PATH, or raise the buffer in git().');
      process.exit(2);
    }
  }

  const problems = evaluate(input);
  if (problems.length === 0) {
    console.log(`check-doc-gate: ${input.files.length} staged file(s), docs-first rules satisfied.`);
    return;
  }
  console.error('check-doc-gate: blocked.');
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}

main();
