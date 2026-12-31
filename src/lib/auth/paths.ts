/** Email links land here (see supabase/templates/confirmation.html). */
export const AUTH_CONFIRM_PATH = "/auth/confirm";

/** Where an invalid, used or expired email link ends up. KOR-6 moves it to /sign-in. */
export const LINK_ERROR_PATH = "/sign-up?error=link_invalid";

/** Default page after signing in. */
export const DEFAULT_SIGNED_IN_PATH = "/";
