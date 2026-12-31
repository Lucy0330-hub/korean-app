import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

type Options = {
  /**
   * Receives the no-store headers that must accompany new session cookies. Route Handlers copy
   * them onto their response, so no cache can serve one learner's session to another.
   */
  onCacheHeaders?: (headers: Record<string, string>) => void;
};

/**
 * Supabase client for Server Functions and Route Handlers. The session lives in the request
 * cookies, so create a new client for every request.
 *
 * Not ready for Server Components: they cannot write cookies, so refreshing an expired session
 * would throw there. src/proxy.ts will refresh sessions first (KOR-6/KOR-10).
 */
export async function createClient({ onCacheHeaders }: Options = {}) {
  const cookieStore = await cookies();

  // Read here, not at import: pages still build when Supabase is not configured.
  // supabase-js throws a clear error when either value is missing.
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
    {
      cookieOptions: {
        httpOnly: true,
        // Secure unless the app is explicitly local, so a missing variable cannot weaken production.
        secure: !process.env.NEXT_PUBLIC_SITE_URL?.startsWith("http://localhost"),
      },
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll(cookiesToSet, headers) {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
          onCacheHeaders?.(headers);
        },
      },
    },
  );
}
