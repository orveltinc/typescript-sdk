/**
 * The CSS is adopted on customers' pages. Output that reads custom properties, registers @property
 * rules, or declares cascade layers would let the page's own Tailwind change Orvelt's elements.
 */
const HOST_DEPENDENT = [/var\(--/, /@property/, /@layer/];

export function assertHostIndependent(source: string, css: string) {
  const leak = HOST_DEPENDENT.find((pattern) => pattern.test(css));
  if (leak)
    throw new Error(
      `${source} compiles to host-dependent CSS (${leak.source}). Use utilities that compile to plain properties, or arbitrary properties such as [box-shadow:…].`,
    );
}
