const adopted = new WeakMap<Document, Set<string>>();

/**
 * Adds a generated stylesheet to the page once. Adopted rather than inserted as a <style> element
 * so pages with a strict style-src CSP still get it. Returns false where constructable stylesheets
 * are unavailable (older browsers, test DOMs), so callers can fall back to inline styles.
 */
export function adoptStyles(document: Document, css: string) {
  const sheets = adopted.get(document) ?? new Set<string>();
  if (sheets.has(css)) return true;
  const Sheet = document.defaultView?.CSSStyleSheet;
  if (!document.adoptedStyleSheets || typeof Sheet?.prototype.replaceSync !== 'function')
    return false;
  const sheet = new Sheet();
  sheet.replaceSync(css);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  adopted.set(document, sheets.add(css));
  return true;
}
