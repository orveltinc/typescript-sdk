import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateStyles } from './generate.ts';
import { findGeneratedModules } from './sources.ts';

const packageRoot = fileURLToPath(new URL('../../', import.meta.url));

/** Each stylesheet has a current generated module, and no module outlives its stylesheet. */
export async function checkStyles() {
  const expected = await generateStyles();
  const differences: string[] = [];
  for (const [path, contents] of expected) {
    const actual = existsSync(path) ? await readFile(path, 'utf8') : undefined;
    if (actual !== contents)
      differences.push(`changed generated styles: ${relative(packageRoot, path)}`);
  }
  for (const path of await findGeneratedModules())
    if (!expected.has(path))
      differences.push(`stale generated styles: ${relative(packageRoot, path)}`);
  return differences;
}
