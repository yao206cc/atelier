/**
 * `next dev` and `next build` write to the same `.next` directory. Running a
 * build while the dev server is alive (or starting dev on a production build)
 * leaves a mixed cache and the runtime fails with "Cannot find module './NNN.js'".
 *
 * `.next/BUILD_ID` only exists after a production build, so its presence tells us
 * the cache belongs to the other mode. Removing it before `next dev` guarantees a
 * clean dev graph.
 */
import { existsSync, rmSync } from 'node:fs';

if (existsSync('.next/BUILD_ID')) {
  rmSync('.next', { recursive: true, force: true });
  console.log('clean-if-prod: removed a production .next cache before dev');
} else {
  console.log('clean-if-prod: dev cache is fine');
}
