import { Glob } from 'bun';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Tailwind stylesheets live beside the browser code that uses them. */
export const browserDirectory = fileURLToPath(new URL('../../src/browser/', import.meta.url));
/** Every generated module ends with this, so stale ones can be found. */
export const MODULE_SUFFIX = '-styles.gen.ts';

export interface Stylesheet {
  /** The .css source, such as src/browser/form/form.css. */
  path: string;
  /** Its file name without the extension, such as 'form'. */
  name: string;
  /** The generated module beside it, such as src/browser/form/form-styles.gen.ts. */
  modulePath: string;
  /** The module's export, such as 'formStyles'. */
  exportName: string;
}

const camelCase = (name: string) =>
  name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase());

export async function findStylesheets(): Promise<Stylesheet[]> {
  const stylesheets: Stylesheet[] = [];
  for await (const file of new Glob('**/*.css').scan(browserDirectory)) {
    const path = join(browserDirectory, file);
    const name = basename(path, '.css');
    stylesheets.push({
      path,
      name,
      modulePath: join(dirname(path), `${name}${MODULE_SUFFIX}`),
      exportName: `${camelCase(name)}Styles`,
    });
  }
  return stylesheets.toSorted((a, b) => a.path.localeCompare(b.path));
}

export async function findGeneratedModules(): Promise<string[]> {
  const paths: string[] = [];
  for await (const file of new Glob(`**/*${MODULE_SUFFIX}`).scan(browserDirectory))
    paths.push(join(browserDirectory, file));
  return paths.toSorted();
}
