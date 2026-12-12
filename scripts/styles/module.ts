import type { Stylesheet } from './sources.ts';

// Single-quoted like the formatter writes it, so formatting never makes the output look stale.
const quote = (text: string) => `'${text.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'`;

/** The TypeScript module that carries one stylesheet's CSS into the browser bundle. */
export function renderStylesModule(stylesheet: Stylesheet, css: string) {
  return [
    `// Generated from ${stylesheet.name}.css by scripts/styles/generate.ts. Edit ${stylesheet.name}.css instead.`,
    `export const ${stylesheet.exportName} =`,
    `  ${quote(css)};`,
    '',
  ].join('\n');
}
