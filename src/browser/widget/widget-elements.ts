// The element the opinions widget draws on the host page.
import { createFrame } from '../shared/iframe.js';

export function buildWidgetFrame(document: Document) {
  const frame = createFrame(
    document,
    'Orvelt opinions',
    'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox',
  );
  Object.assign(frame.style, { width: '100%', height: '700px', border: '0', display: 'block' });
  return frame;
}
