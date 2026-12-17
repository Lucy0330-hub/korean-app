/**
 * Builds the privacy policy markdown shown on /privacy (KOR-12).
 *
 * The wording lives in `src/content/privacy-policy.vi.md` so the product owner can edit it
 * without touching components. This module only fills its placeholders.
 */

export const PRIVACY_POLICY_CONFIG = {
  /** Date of the shipped version (ISO). Change it whenever the policy text changes. */
  lastUpdated: "2026-12-10",
  /** Region of the production Supabase project. Confirm when that project is created. */
  supabaseRegion: "Singapore",
} as const;

/** Shown when NEXT_PUBLIC_CONTACT_EMAIL is not set (local, CI, previews). */
export const CONTACT_EMAIL_FALLBACK = "(email liên hệ sẽ được cập nhật)";

export type PolicyValues = {
  lastUpdated: string;
  supabaseRegion: string;
  contactEmail?: string;
  /** Fail instead of showing the fallback text (production builds). */
  requireContactEmail?: boolean;
};

const EMAIL_PATTERN = /^[^\s@<>()[\]]+@[^\s@<>()[\]]+\.[^\s@<>()[\]]+$/;
const LEADING_COMMENT = /^\s*<!--[\s\S]*?-->\s*/;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Formats an ISO date (YYYY-MM-DD) as the Vietnamese DD/MM/YYYY. */
export function formatVietnameseDate(isoDate: string): string {
  const match = ISO_DATE.exec(isoDate);
  if (!match) {
    throw new Error(`Expected a YYYY-MM-DD date, got "${isoDate}"`);
  }
  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}

/** Contact line: a mailto link when a valid email is configured, otherwise the fallback text. */
export function contactMarkdown(email: string | undefined): string {
  const trimmed = email?.trim();
  if (!trimmed) {
    return CONTACT_EMAIL_FALLBACK;
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    throw new Error("NEXT_PUBLIC_CONTACT_EMAIL is not a valid email address");
  }
  return `[${trimmed}](mailto:${trimmed})`;
}

/**
 * Removes the editor's note at the top of the content file and fills every placeholder.
 * Throws if a placeholder is left, so a typo in the content file fails the build
 * instead of shipping "{{...}}" to learners.
 */
export function buildPolicyMarkdown(source: string, values: PolicyValues): string {
  if (values.requireContactEmail && !values.contactEmail?.trim()) {
    throw new Error("NEXT_PUBLIC_CONTACT_EMAIL must be set for a production build");
  }
  const filled = source
    .replace(LEADING_COMMENT, "")
    .replaceAll("{{LAST_UPDATED}}", formatVietnameseDate(values.lastUpdated))
    .replaceAll("{{SUPABASE_REGION}}", values.supabaseRegion)
    .replaceAll("{{CONTACT_EMAIL}}", contactMarkdown(values.contactEmail));

  const leftover = filled.match(/\{\{[A-Z_]+\}\}/);
  if (leftover) {
    throw new Error(`Unknown placeholder ${leftover[0]} in the privacy policy`);
  }
  return filled;
}
