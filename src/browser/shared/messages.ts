import { isRecord, isUuid } from './checks.js';

type EmbedMessage =
  | { type: 'opinion-ready' }
  | { type: 'close-requested' }
  | { type: 'opinion-session-created'; url: string }
  | { type: 'resize'; height: number }
  | { type: 'opinion-submitted'; isPrivate: boolean }
  | { type: 'open-opinion-requested' };

function readMessage(data: unknown): EmbedMessage | undefined {
  if (!isRecord(data) || data.source !== 'orvelt-opinion-embed') return undefined;
  const { type } = data;
  if (type === 'opinion-ready') return { type };
  if (type === 'close-requested') return { type };
  if (type === 'opinion-session-created' && typeof data.url === 'string')
    return { type, url: data.url };
  if (type === 'resize' && Number.isSafeInteger(data.height) && (data.height as number) >= 0)
    return { type, height: data.height as number };
  if (type === 'opinion-submitted' && typeof data.isPrivate === 'boolean')
    return { type, isPrivate: data.isPrivate };
  if (type === 'open-opinion-requested') return { type };
  return undefined;
}

/** Messages the host page sends into an Orvelt iframe. */
export function postToFrame(
  iframe: HTMLIFrameElement,
  origin: string,
  type: 'start-opinion' | 'opinions-changed',
) {
  iframe.contentWindow?.postMessage({ source: 'orvelt-opinion-host', type }, origin);
}

/** Attaches only to your iframe; ignores messages from other origins/windows. */
export function attachOpinionEmbed(
  iframe: HTMLIFrameElement,
  options: {
    onSubmitted?: (result: { isPrivate: boolean }) => void;
    onSessionCreated?: (url: string) => void;
    onReady?: () => void;
    /** The visitor pressed the form's close button (shown when the URL has `closeButton: true`). */
    onClose?: () => void;
    /** The opinions widget's visitor pressed **Write an opinion**. */
    onOpenRequested?: () => void;
  } = {},
) {
  const host = iframe.ownerDocument.defaultView;
  if (!host) throw new TypeError('The iframe must belong to a browser document.');
  const origin = new URL(iframe.src, host.location.href).origin;
  const receive = (event: MessageEvent) => {
    if (event.origin !== origin || event.source !== iframe.contentWindow) return;
    const message = readMessage(event.data);
    if (!message) return;
    if (message.type === 'opinion-ready') {
      options.onReady?.();
    } else if (message.type === 'resize') {
      iframe.style.height = `${Math.max(200, Math.min(message.height, 2000))}px`;
    } else if (message.type === 'opinion-session-created') {
      if (!URL.canParse(message.url)) return;
      const sessionUrl = new URL(message.url);
      const fragment = new URLSearchParams(sessionUrl.hash.slice(1));
      if (
        sessionUrl.origin === origin &&
        sessionUrl.pathname === new URL(iframe.src).pathname &&
        !sessionUrl.username &&
        !sessionUrl.password &&
        [...fragment.keys()].length === 1 &&
        isUuid(fragment.get('session'))
      )
        options.onSessionCreated?.(sessionUrl.href);
    } else if (message.type === 'close-requested') {
      options.onClose?.();
    } else if (message.type === 'open-opinion-requested') {
      options.onOpenRequested?.();
    } else options.onSubmitted?.({ isPrivate: message.isPrivate });
  };
  host.addEventListener('message', receive);
  return () => host.removeEventListener('message', receive);
}
