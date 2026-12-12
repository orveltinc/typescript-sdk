/** Resolves a selector or element to a connected element in a browser document. */
export function resolveTarget(target: HTMLElement | string) {
  const element =
    typeof target === 'string' ? globalThis.document?.querySelector<HTMLElement>(target) : target;
  const host = element?.ownerDocument.defaultView;
  if (!element || !host || !element.isConnected) return undefined;
  return { element, host };
}

/**
 * A sandboxed, referrer-free Orvelt iframe that is not yet in the document. Callers set `src` last,
 * after any other attributes.
 */
export function createFrame(document: Document, title: string, sandbox: string) {
  const frame = document.createElement('iframe');
  frame.title = title;
  frame.setAttribute('sandbox', sandbox);
  frame.referrerPolicy = 'no-referrer';
  return frame;
}

/**
 * Reports a frame that fails to load or does not become ready within 15 seconds, at most once.
 * `isWaiting` lets a ready, replaced or disposed frame stay silent. Returns a function that stops
 * watching.
 */
export function watchReadiness(
  frame: HTMLIFrameElement,
  host: Window,
  isWaiting: () => boolean,
  report: () => void,
) {
  let reported = false;
  const reportFailure = () => {
    if (!isWaiting() || reported) return;
    reported = true;
    report();
  };
  frame.addEventListener('error', reportFailure);
  const timeout = host.setTimeout(reportFailure, 15_000);
  return () => {
    host.clearTimeout(timeout);
    frame.removeEventListener('error', reportFailure);
  };
}
