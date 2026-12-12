import { dirname } from 'node:path';
import { compile } from 'tailwindcss';

/** Compiles a Tailwind stylesheet that uses only @apply into minified, plain CSS. */
export async function compileStylesheet(path: string) {
  const compiler = await compile(await Bun.file(path).text(), {
    base: dirname(path),
    loadStylesheet: async (id, base) => {
      const resolved = Bun.resolveSync(id, base);
      return { path: resolved, base: dirname(resolved), content: await Bun.file(resolved).text() };
    },
  });
  return minify(compiler.build([]));
}

/** Minifies with Bun's own CSS bundler, so Tailwind is the generator's only dependency. */
async function minify(css: string) {
  const entry = '/stylesheet.css';
  const result = await Bun.build({ entrypoints: [entry], files: { [entry]: css }, minify: true });
  const output = result.outputs[0];
  if (!result.success || !output)
    throw new AggregateError(result.logs, 'The stylesheet did not minify.');
  // Tailwind's license banner is for copies of Tailwind itself; the output here is Orvelt's CSS.
  return (await output.text()).replace(/\/\*![^]*?\*\//, '').trim();
}
