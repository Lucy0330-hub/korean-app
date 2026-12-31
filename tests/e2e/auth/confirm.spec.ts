import { expect, test } from "@playwright/test";
import { clientFromBrowser, sessionCookies, signUpThroughApi, uniqueEmail } from "../helpers/auth";
import { linkIn, waitForMail } from "../helpers/mailpit";

// KOR-5, part 1: the link in the verification email. Users are created through the Auth API;
// the sign-up form and the visible error message come with part 2.

const LINK_ERROR_URL = /\/sign-up\?error=link_invalid$/;

async function newVerificationLink(email = uniqueEmail()) {
  await signUpThroughApi(email);
  return linkIn(await waitForMail(email), "/auth/confirm");
}

test.describe("Email verification link", () => {
  test(
    "[TC-AUTH-011] verification link confirms the email, signs in and opens the home page",
    { tag: "@system" },
    async ({ page, context, baseURL }) => {
      const email = uniqueEmail();
      const link = await newVerificationLink(email);
      // A mail scanner probing the link must not use it up.
      expect((await page.request.head(link)).status()).toBe(200);
      const response = await page.goto(link);

      await expect(page).toHaveURL(`${baseURL}/`);
      const redirect = await response?.request().redirectedFrom()?.response();
      expect(redirect?.headers()["cache-control"]).toContain("no-store");

      const cookies = await sessionCookies(context);
      expect(cookies.length).toBeGreaterThan(0);
      expect(cookies.every((cookie) => cookie.httpOnly)).toBe(true);

      const supabase = await clientFromBrowser(context);
      const { data } = await supabase.auth.getUser();
      expect(data.user?.email).toBe(email);
      expect(data.user?.email_confirmed_at).toBeTruthy();

      const profiles = await supabase.from("profiles").select("id, username");
      expect(profiles.data).toEqual([{ id: data.user?.id, username: expect.stringMatching(/^hoc_/) }]);
    },
  );

  test(
    "[TC-AUTH-014] used, altered or incomplete link opens the link error page without a session",
    { tag: "@system" },
    async ({ page, context, browser }) => {
      const link = await newVerificationLink();
      const firstVisit = await browser.newContext();
      await firstVisit.request.get(link);
      expect(await sessionCookies(firstVisit)).not.toHaveLength(0);
      await firstVisit.close();

      const altered = (await newVerificationLink()).replace(/token_hash=[^&]+/, "token_hash=pkce_altered");
      for (const url of [link, altered, "/auth/confirm"]) {
        await page.goto(url);
        await expect(page).toHaveURL(LINK_ERROR_URL);
        expect(await sessionCookies(context)).toHaveLength(0);
      }
    },
  );

  test(
    "[TC-AUTH-017] verification link never redirects to another site",
    { tag: "@system" },
    async ({ page, baseURL }) => {
      const link = await newVerificationLink();
      await page.goto(`${link}&next=${encodeURIComponent("//example.com")}`);
      await expect(page).toHaveURL(`${baseURL}/`);
    },
  );
});
