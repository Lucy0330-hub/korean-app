import { randomUUID } from "node:crypto";
import type { BrowserContext } from "@playwright/test";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
const APP_URL = process.env.BASE_URL ?? `http://localhost:${process.env.PORT ?? 3000}`;
// The only origin supabase/config.jsonc allows in email links.
const LOCAL_APP_URL = "http://localhost:3000";

export const PASSWORD = "matkhau123";

/** Auth tests create users, so they must never reach a shared or production project. */
export function assertLocalOnly() {
  const host = URL.canParse(SUPABASE_URL) ? new URL(SUPABASE_URL).hostname : "";
  if (host !== "localhost" && host !== "127.0.0.1") {
    throw new Error(
      `Auth tests use local Supabase only, but NEXT_PUBLIC_SUPABASE_URL is "${SUPABASE_URL}". See .env.example.`,
    );
  }
  if (!URL.canParse(APP_URL) || new URL(APP_URL).origin !== LOCAL_APP_URL) {
    throw new Error(`Auth tests need the app at ${LOCAL_APP_URL}, not "${APP_URL}": email links open that address.`);
  }
}

/** A new address per test keeps parallel tests independent. */
export function uniqueEmail() {
  return `e2e+${randomUUID()}@example.test`;
}

/** Signs up through the public Auth API, as the sign-up form's server code does. */
export async function signUpThroughApi(email: string, password = PASSWORD) {
  assertLocalOnly();
  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${LOCAL_APP_URL}/auth/confirm` },
  });
  if (error) throw error;
}

/** Supabase client that uses the browser's session cookies, to check who is signed in. */
export async function clientFromBrowser(context: BrowserContext) {
  assertLocalOnly();
  const cookies = await context.cookies(APP_URL);
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: { getAll: () => cookies.map(({ name, value }) => ({ name, value })), setAll: () => {} },
  });
}

export async function sessionCookies(context: BrowserContext) {
  return (await context.cookies(APP_URL)).filter(({ name }) => /^sb-.*-auth-token(\.\d+)?$/.test(name));
}
