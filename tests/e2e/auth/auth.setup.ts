import { expect, test as setup } from "@playwright/test";
import { assertLocalOnly, signUpThroughApi, uniqueEmail } from "../helpers/auth";
import { VERIFY_SUBJECT, waitForMail } from "../helpers/mailpit";

// Supabase loads custom email templates about 10 seconds after it starts and sends its English
// defaults until then, although its health checks already pass.
setup("local Supabase sends the app's own emails", async () => {
  setup.setTimeout(90_000);
  assertLocalOnly();
  await expect(async () => {
    const email = uniqueEmail();
    await signUpThroughApi(email);
    expect((await waitForMail(email)).subject).toBe(VERIFY_SUBJECT);
  }).toPass({ intervals: [2_000], timeout: 60_000 });
});
