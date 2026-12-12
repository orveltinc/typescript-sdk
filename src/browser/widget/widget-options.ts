import { checkAppearance, type OpinionAppearance } from '../shared/appearance.js';
import {
  DEFAULT_ORIGIN,
  invalid,
  isRecord,
  isUuid,
  parseStorefrontOrigin,
} from '../shared/checks.js';

const WIDGET_SORTS = ['newest', 'oldest', 'helpful'] as const;
const WIDGET_VERIFICATIONS = ['all', 'verified'] as const;
const WIDGET_MEDIA = ['all', 'photos'] as const;

export interface OpinionWidgetConfiguration {
  projectId: string;
  /** Optional storefront origin. Defaults to https://orvelt.com; override for staging or local development. */
  origin?: string;
  /** Styles inside the display. Its shape is fixed, so there is no radius. */
  appearance?: Omit<OpinionAppearance, 'radius'>;
  /** The starting order. Defaults to 'newest'; visitors can change it. */
  sort?: (typeof WIDGET_SORTS)[number];
  /** Start on verified opinions only. Defaults to 'all'; visitors can change it. */
  verification?: (typeof WIDGET_VERIFICATIONS)[number];
  /** Start on opinions with photos only. Defaults to 'all'; visitors can change it. */
  media?: (typeof WIDGET_MEDIA)[number];
}

export type OpinionWidgetOptions = OpinionWidgetConfiguration & {
  onSubmitted?: (result: { isPrivate: boolean }) => void;
  /** Called when the iframe cannot load or does not become ready within 15 seconds. */
  onError?: (error: Error) => void;
};

/** Checks plain-JavaScript callers too, so a bad configuration fails before any iframe loads. */
export function parseWidgetOptions(options: OpinionWidgetConfiguration) {
  const { projectId, origin = DEFAULT_ORIGIN, appearance, sort, verification, media } = options;
  if (!isUuid(projectId)) invalid('projectId must be a UUID.');
  if (typeof origin !== 'string') invalid('origin must be a URL.');
  checkAppearance(appearance);
  if (isRecord(appearance) && 'radius' in appearance)
    invalid('The opinions widget has a fixed shape; remove appearance.radius.');
  if (sort !== undefined && !WIDGET_SORTS.includes(sort))
    invalid("sort must be 'newest', 'oldest', or 'helpful'.");
  if (verification !== undefined && !WIDGET_VERIFICATIONS.includes(verification))
    invalid("verification must be 'all' or 'verified'.");
  if (media !== undefined && !WIDGET_MEDIA.includes(media))
    invalid("media must be 'all' or 'photos'.");
  // The form opens in a modal over the host page, so there is no tab to send visitors back from.
  if (isRecord(options) && 'returnUrl' in options)
    invalid('The opinions widget opens its form over your page; remove returnUrl.');
  return {
    projectId,
    origin: parseStorefrontOrigin(origin),
    appearance,
    sort,
    verification,
    media,
  };
}
