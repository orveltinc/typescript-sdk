// Type-only imports are erased, so the browser bundle never carries the generated client.
import type {
  OpinionEmbedConfiguration as OpinionEmbedContract,
  OpinionEmbedSchema0,
} from '../../generated/types.gen.js';
import { checkAppearance, type OpinionAppearance } from '../shared/appearance.js';
import { DEFAULT_ORIGIN, invalid, isJson, isUuid } from '../shared/checks.js';

export type OpinionEmbedConfiguration = Omit<OpinionEmbedContract, 'visibility' | 'attributes'> & {
  /** Defaults to 'public'. */
  visibility?: OpinionEmbedContract['visibility'];
  /** Arbitrary JSON metadata saved with the opinion; not public identity or verification proof. */
  attributes?: OpinionEmbedSchema0;
  /** Optional storefront origin. Defaults to https://orvelt.com; override for staging or local development. */
  origin?: string;
  /** Identifier-only resume URL. Reopens only where the iframe has its own saved credential. */
  sessionUrl?: string;
  /** Render now, but defer session/workflow startup until the host calls start(). */
  deferStart?: boolean;
  /**
   * Show a close button in the form's top-right corner. Defaults to on for open() and, for
   * mount(), whenever onClose is set. Pressing it calls onClose.
   */
  closeButton?: boolean;
  /** Styles inside the form. Style the iframe and modal from your page with the `orvelt-*` classes. */
  appearance?: OpinionAppearance;
  onSubmitted?: (result: { isPrivate: boolean }) => void;
  onSessionCreated?: (url: string) => void;
  onReady?: () => void;
  /** Called when the iframe cannot load or does not become ready within 15 seconds. */
  onError?: (error: Error) => void;
  /** The visitor closed the form: its close button, or Escape/backdrop click in open() mode. */
  onClose?: () => void;
};

// oxlint-disable-next-line no-control-regex -- External references must not contain control characters.
const CONTROL_CHARACTER = /[\x00-\x1f\x7f]/;

/** Checks plain-JavaScript callers too, so a bad configuration fails before any iframe loads. */
export function parseFormOptions(options: OpinionEmbedConfiguration) {
  const {
    projectId,
    visibility = 'public',
    externalUserId,
    attributes,
    origin = DEFAULT_ORIGIN,
    sessionUrl,
    deferStart = false,
    closeButton,
    appearance,
  } = options;
  if (!isUuid(projectId)) invalid('projectId must be a UUID.');
  if (visibility !== 'public' && visibility !== 'private')
    invalid("visibility must be 'public' or 'private'.");
  const reference = typeof externalUserId === 'string' ? externalUserId.trim() : externalUserId;
  if (
    reference !== undefined &&
    (typeof reference !== 'string' ||
      !reference ||
      reference.length > 256 ||
      CONTROL_CHARACTER.test(reference))
  )
    invalid('externalUserId must be 1–256 characters without control characters.');
  if (attributes !== undefined && !isJson(attributes))
    invalid(
      'attributes must be JSON: plain objects, arrays, strings, finite numbers, booleans, or null.',
    );
  if (typeof origin !== 'string') invalid('origin must be a URL.');
  if (sessionUrl !== undefined && typeof sessionUrl !== 'string')
    invalid('sessionUrl must be a URL.');
  if (typeof deferStart !== 'boolean') invalid('deferStart must be a boolean.');
  if (closeButton !== undefined && typeof closeButton !== 'boolean')
    invalid('closeButton must be a boolean.');
  checkAppearance(appearance);
  return {
    projectId,
    visibility,
    externalUserId: reference,
    attributes,
    origin,
    sessionUrl,
    deferStart,
    closeButton,
    appearance,
  };
}

/** A resume URL names only the session, for this project and storefront, never a bearer token. */
export function parseResumeUrl(sessionUrl: string, origin: URL, projectId: string) {
  const url = new URL(sessionUrl);
  const fragment = new URLSearchParams(url.hash.slice(1));
  const sessionId = fragment.get('session');
  if (
    url.origin !== origin.origin ||
    url.username ||
    url.password ||
    url.pathname !== `/embed/opinion/${projectId}` ||
    [...fragment.keys()].length !== 1 ||
    !isUuid(sessionId)
  )
    throw new TypeError(
      'Use an identifier-only resume URL for this project and storefront, without a bearer token.',
    );
  return url;
}
