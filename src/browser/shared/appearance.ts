import { invalid, isRecord } from './checks.js';

const HEX_COLOR = /^#(?:[0-9a-f]{3}){1,2}$/i;
const COLOR_SCHEMES = ['light', 'dark', 'system'] as const;

/** Styles inside the hosted page, passed to it in the iframe URL. */
export interface OpinionAppearance {
  /** Hex color for buttons, focus rings, and highlights, such as '#4f46e5'. */
  accentColor?: string;
  /** Defaults to 'light'; 'system' follows the visitor's device setting. */
  colorScheme?: (typeof COLOR_SCHEMES)[number];
  /** Corner radius of fields and buttons, in pixels. */
  radius?: number;
}

export function checkAppearance(appearance: OpinionAppearance | undefined) {
  if (appearance === undefined) return;
  if (!isRecord(appearance) || Array.isArray(appearance)) invalid('appearance must be an object.');
  // Plain-JavaScript callers can pass anything, so each field is checked below.
  const { accentColor, colorScheme, radius }: OpinionAppearance = appearance;
  if (
    accentColor !== undefined &&
    (typeof accentColor !== 'string' || !HEX_COLOR.test(accentColor))
  )
    invalid('Use a hex color such as #4f46e5.');
  if (colorScheme !== undefined && !COLOR_SCHEMES.includes(colorScheme))
    invalid("colorScheme must be 'light', 'dark', or 'system'.");
  if (radius !== undefined && !(Number.isSafeInteger(radius) && radius >= 0 && radius <= 24))
    invalid('radius must be a whole number of pixels from 0 to 24.');
}

/** Writes appearance and the close button into an iframe URL. */
export function setPresentation(
  url: URL,
  configuration: { appearance?: OpinionAppearance; closeButton?: boolean },
) {
  const { accentColor, colorScheme, radius } = configuration.appearance ?? {};
  if (accentColor) {
    const hex = accentColor.slice(1).toLowerCase();
    url.searchParams.set(
      'accent',
      `#${hex.length === 3 ? [...hex].map((digit) => digit + digit).join('') : hex}`,
    );
  }
  if (colorScheme) url.searchParams.set('theme', colorScheme);
  if (radius !== undefined) url.searchParams.set('radius', String(radius));
  if (configuration.closeButton) url.searchParams.set('close', 'button');
}
