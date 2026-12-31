// Only used to parse relative paths; never appears in the result.
const BASE = "http://base.invalid";

// Returning to these after signing in would loop or run an auth handler again.
const AUTH_ROUTES = /^\/(sign-in|sign-up|auth)(\/|$)/i;

/**
 * Returns `value` when it is a path inside this app, otherwise null.
 * Guards every redirect that takes its target from the URL (open redirects).
 */
export function safeNext(value: string | null | undefined): string | null {
  // Browsers read "\" as "/" and drop tabs and newlines, so "/\evil.test" means "//evil.test".
  if (!value?.startsWith("/") || /[\\\u0000-\u001f\u007f]/.test(value)) return null;

  let url: URL;
  let pathname: string;
  try {
    url = new URL(value, BASE);
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return null;
  }
  // Checked after parsing: "/.//evil.test" is normalized to "//evil.test".
  if (url.origin !== BASE || url.pathname.startsWith("//")) return null;
  if (AUTH_ROUTES.test(pathname)) return null;

  return url.pathname + url.search + url.hash;
}
