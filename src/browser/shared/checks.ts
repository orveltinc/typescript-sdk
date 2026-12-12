// Checks on caller input are hand-written so the browser bundle carries no schema library. Plain
// JavaScript callers (the script tag) get no type checking, so a bad configuration must fail
// before any iframe loads. Unit tests keep these checks in step with the generated API contract.

export const DEFAULT_ORIGIN = 'https://orvelt.com';

const UUID =
  /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;

export const isUuid = (value: unknown): value is string =>
  typeof value === 'string' && UUID.test(value);
export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** JSON values that survive a JSON.stringify round trip unchanged. */
export function isJson(value: unknown): boolean {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return true;
  if (typeof value === 'number') return Number.isFinite(value);
  // Spreading turns holes into undefined, which JSON would silently rewrite as null.
  if (Array.isArray(value)) return [...value].every(isJson);
  if (!isRecord(value)) return false;
  // Plain objects from any realm; class instances such as Date or Map are not JSON.
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== null && Object.getPrototypeOf(prototype) !== null) return false;
  return Object.values(value).every(isJson);
}

export function invalid(message: string): never {
  throw new TypeError(message);
}

export function parseStorefrontOrigin(value: string) {
  const origin = new URL(value);
  if (
    !['http:', 'https:'].includes(origin.protocol) ||
    origin.username ||
    origin.password ||
    origin.pathname !== '/' ||
    origin.search ||
    origin.hash
  )
    throw new TypeError('Use an HTTP(S) storefront origin without credentials, paths, or queries.');
  return origin;
}
