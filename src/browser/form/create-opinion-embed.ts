import { resolveTarget, watchReadiness } from '../shared/iframe.js';
import { attachOpinionEmbed, postToFrame } from '../shared/messages.js';
import { adoptStyles } from '../shared/styles.js';
import { buildFormFrame, buildModal } from './form-elements.js';
import type { OpinionEmbedConfiguration } from './form-options.js';
import { formStyles } from './form-styles.gen.js';
import { opinionEmbedUrl } from './form-url.js';

/**
 * SSR-safe. No API key, business server, fetch, or customer authentication is performed here.
 * mount() places the iframe in your element (your layout or modal); open() shows it in an
 * Orvelt-managed modal. One configured embed shows at most one form at a time.
 */
export function createOpinionEmbed(options: OpinionEmbedConfiguration) {
  const inlineUrl = opinionEmbedUrl(options);
  // Validated with the rest of the configuration; the modal always offers a way out.
  const modalUrl = opinionEmbedUrl({ ...options, closeButton: true });
  const origin = new URL(inlineUrl).origin;
  let iframe: HTMLIFrameElement | null = null;
  let container: HTMLElement | null = null;
  let dialog: HTMLDialogElement | null = null;
  let removeDialog: (() => void) | undefined;
  let detach: (() => void) | undefined;
  let pending: Promise<HTMLIFrameElement> | undefined;
  let ready = false;
  let submitted = false;
  let cancelReadinessTimeout: (() => void) | undefined;
  let startRequested = !options.deferStart;
  function start() {
    startRequested = true;
    if (!ready || !iframe) return;
    postToFrame(iframe, origin, 'start-opinion');
  }
  function unmount() {
    cancelReadinessTimeout?.();
    cancelReadinessTimeout = undefined;
    detach?.();
    detach = undefined;
    iframe?.remove();
    iframe = null;
    removeDialog?.();
    removeDialog = undefined;
    dialog = null;
    container = null;
    pending = undefined;
    ready = false;
    submitted = false;
    startRequested = !options.deferStart;
  }
  /** Closes the modal; a closed modal keeps the visitor's progress until it is submitted. */
  function close() {
    dialog?.close();
  }
  function place(element: HTMLElement, host: Window, placement: 'inline' | 'modal') {
    const styled = adoptStyles(element.ownerDocument, formStyles);
    container = element;
    const frame = buildFormFrame(element.ownerDocument, placement, styled);
    frame.src = placement === 'modal' ? modalUrl : inlineUrl;
    detach = attachOpinionEmbed(frame, {
      onSubmitted: (result) => {
        submitted = true;
        options.onSubmitted?.(result);
      },
      onSessionCreated: options.onSessionCreated,
      onReady: () => {
        if (iframe !== frame) return;
        ready = true;
        cancelReadinessTimeout?.();
        cancelReadinessTimeout = undefined;
        options.onReady?.();
        if (startRequested) start();
      },
      onClose: () => (dialog ? close() : options.onClose?.()),
    });
    iframe = frame;
    if (options.onError)
      cancelReadinessTimeout = watchReadiness(
        frame,
        host,
        () => iframe === frame && !ready,
        () => options.onError?.(new Error('The opinion form could not be loaded.')),
      );
    element.append(frame);
    pending = Promise.resolve(frame);
    return pending;
  }
  /** Places the iframe in your element, such as a page section or your own modal. */
  function mount(target: HTMLElement | string): Promise<HTMLIFrameElement> {
    const resolved = resolveTarget(target);
    if (!resolved)
      return Promise.reject(new TypeError('Mount the form into a connected browser element.'));
    const { element, host } = resolved;
    if (container === element && !dialog && iframe?.isConnected)
      return pending ?? Promise.resolve(iframe);
    unmount();
    return place(element, host, 'inline');
  }
  /**
   * Shows the form in a modal with a close button, Escape, and backdrop click. Reopening after a
   * close resumes the same opinion; after a submission it starts a new one.
   */
  function open(): Promise<HTMLIFrameElement> {
    const document = globalThis.document;
    const host = document?.defaultView;
    if (!document?.body || !host)
      return Promise.reject(new TypeError('Open the form from a browser page.'));
    if (dialog?.isConnected && iframe?.isConnected) {
      if (!dialog.open) dialog.showModal();
      return pending ?? Promise.resolve(iframe);
    }
    unmount();
    const { modal, remove } = buildModal(
      document,
      options.appearance?.colorScheme ?? 'light',
      () => {
        if (submitted) unmount();
        options.onClose?.();
      },
    );
    removeDialog = remove;
    dialog = modal;
    const frame = place(modal, host, 'modal');
    modal.showModal();
    return frame;
  }
  return { mount, open, close, start, unmount };
}
