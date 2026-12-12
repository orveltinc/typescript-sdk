import { setPresentation } from '../shared/appearance.js';
import { parseWidgetOptions, type OpinionWidgetConfiguration } from './widget-options.js';

/** Builds the credential-free URL for the hosted display of a project's public opinions. */
export function opinionWidgetUrl(options: OpinionWidgetConfiguration): string {
  const { projectId, origin, appearance, sort, verification, media } = parseWidgetOptions(options);
  const url = new URL(`/embed/opinions/${projectId}`, origin);
  if (sort && sort !== 'newest') url.searchParams.set('sort', sort);
  if (verification && verification !== 'all') url.searchParams.set('verification', verification);
  if (media && media !== 'all') url.searchParams.set('media', media);
  setPresentation(url, { appearance });
  return url.href;
}
