import type { NextRequest } from "next/server";
import { DEFAULT_SIGNED_IN_PATH, LINK_ERROR_PATH } from "@/lib/auth/paths";
import { safeNext } from "@/lib/auth/safe-next";
import { createClient } from "@/lib/supabase/server";

/** Opens an email verification link: confirms the email, signs the learner in and redirects. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const headers = new Headers({ "Cache-Control": "no-store" });

  const confirmed = await confirmEmail(searchParams, headers);
  headers.set(
    "Location",
    confirmed ? (safeNext(searchParams.get("next")) ?? DEFAULT_SIGNED_IN_PATH) : LINK_ERROR_PATH,
  );
  return new Response(null, { status: 307, headers });
}

/**
 * Without this, Next.js answers HEAD with GET, and a mail scanner that only probes the link would
 * use up its one-time token.
 */
export function HEAD() {
  return new Response(null, { headers: { "Cache-Control": "no-store" } });
}

async function confirmEmail(searchParams: URLSearchParams, headers: Headers): Promise<boolean> {
  const tokenHash = searchParams.get("token_hash");
  if (!tokenHash || searchParams.get("type") !== "email") return false;

  try {
    const supabase = await createClient({
      onCacheHeaders: (cacheHeaders) => {
        for (const [name, value] of Object.entries(cacheHeaders)) headers.set(name, value);
      },
    });
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "email" });
    if (!error) return true;
    // Codes only: messages could carry personal data, and the token must never be logged.
    console.error("auth/confirm failed:", error.code ?? error.name);
  } catch (error) {
    console.error("auth/confirm failed:", error instanceof Error ? error.name : "unknown");
  }
  return false;
}
