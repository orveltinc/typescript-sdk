import { createOpinionEmbed } from '../form/create-opinion-embed.js';
import { resolveTarget, watchReadiness } from '../shared/iframe.js';
import { attachOpinionEmbed, postToFrame } from '../shared/messages.js';
import { buildWidgetFrame } from './widget-elements.js';
import type { OpinionWidgetOptions } from './widget-options.js';
import { opinionWidgetUrl } from './widget-url.js';

/**
 * Mounts the public opinions display in a connected host element. No session or credentials are
 * created; the returned function removes the frame and all message/load listeners.
 */
export function mountOpinionWidget(
  target: HTMLElement | string,
  options: OpinionWidgetOptions,
): () => void {
  const url = opinionWidgetUrl(options);
  const resolved = resolveTarget(target);
  if (!resolved) throw new TypeError('Mount the opinions widget into a connected browser element.');
  const { element, host } = resolved;

  // The widget grows to fit its opinions, so a modal inside it could open out of view. It asks
  // instead, and the opinion form opens in Orvelt's modal over this page.
  const widgetUrl = new URL(url);
  widgetUrl.searchParams.set('modal', 'host');
  const form = createOpinionEmbed({
    projectId: options.projectId,
    origin: options.origin,
    appearance: options.appearance,
    onSubmitted: (result) => {
      options.onSubmitted?.(result);
      postToFrame(iframe, widgetUrl.origin, 'opinions-changed');
    },
  });

  const iframe = buildWidgetFrame(element.ownerDocument);
  iframe.src = widgetUrl.href;

  let ready = false;
  let disposed = false;
  let cancelTimeout: (() => void) | undefined;
  const detach = attachOpinionEmbed(iframe, {
    onReady: () => {
      ready = true;
      cancelTimeout?.();
      cancelTimeout = undefined;
    },
    onOpenRequested: () => void form.open(),
  });
  if (options.onError)
    cancelTimeout = watchReadiness(
      iframe,
      host,
      () => !disposed && !ready,
      () => options.onError?.(new Error('The opinions widget could not be loaded.')),
    );
  element.append(iframe);

  return () => {
    if (disposed) return;
    disposed = true;
    cancelTimeout?.();
    cancelTimeout = undefined;
    detach();
    form.unmount();
    iframe.remove();
  };
}
