import { compileStylesheet } from './compile.ts';
import { assertHostIndependent } from './guard.ts';
import { renderStylesModule } from './module.ts';
import { findStylesheets } from './sources.ts';

/**
 * Compiles each Tailwind stylesheet under src/browser/ into a `<name>-styles.gen.ts` module beside
 * it, which the browser SDK adopts on the host page. Returns the modules keyed by path, without
 * writing them, so the check can compare them with committed output.
 */
export async function generateStyles() {
  const modules = new Map<string, string>();
  for (const stylesheet of await findStylesheets()) {
    const css = await compileStylesheet(stylesheet.path);
    assertHostIndependent(`${stylesheet.name}.css`, css);
    modules.set(stylesheet.modulePath, renderStylesModule(stylesheet, css));
  }
  return modules;
}

if (import.meta.main) {
  for (const [path, contents] of await generateStyles()) await Bun.write(path, contents);
}
