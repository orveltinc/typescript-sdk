import { setPresentation } from '../shared/appearance.js';
import { parseStorefrontOrigin } from '../shared/checks.js';
import {
  parseFormOptions,
  parseResumeUrl,
  type OpinionEmbedConfiguration,
} from './form-options.js';

/** Frontend-only installation URL. Orvelt creates the visitor session inside the iframe. */
export function opinionEmbedUrl(options: OpinionEmbedConfiguration): string {
  const configuration = parseFormOptions({
    ...options,
    closeButton: options.closeButton ?? Boolean(options.onClose),
  });
  const origin = parseStorefrontOrigin(configuration.origin);
  if (configuration.sessionUrl) {
    const url = parseResumeUrl(configuration.sessionUrl, origin, configuration.projectId);
    if (configuration.deferStart) url.searchParams.set('startup', 'deferred');
    setPresentation(url, configuration);
    return url.href;
  }
  const url = new URL(`/embed/opinion/${configuration.projectId}`, origin);
  url.searchParams.set('visibility', configuration.visibility);
  if (configuration.externalUserId)
    url.searchParams.set('externalUserId', configuration.externalUserId);
  if (configuration.attributes !== undefined)
    url.hash = new URLSearchParams({
      attributes: JSON.stringify(configuration.attributes),
    }).toString();
  if (configuration.deferStart) url.searchParams.set('startup', 'deferred');
  setPresentation(url, configuration);
  return url.href;
}
