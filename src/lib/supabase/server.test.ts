import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createClient } from "./server";

const { createServerClient, set } = vi.hoisted(() => ({ createServerClient: vi.fn(), set: vi.fn() }));
vi.mock("@supabase/ssr", () => ({ createServerClient }));
vi.mock("next/headers", () => ({ cookies: async () => ({ getAll: () => [], set }) }));

beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.unstubAllEnvs());

test.each([
  ["http://localhost:3000", false],
  ["https://app.example.com", true],
  ["http://app.example.com", true],
  [undefined, true],
])("with site URL %s, session cookies are httpOnly and secure is %s", async (siteUrl, secure) => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", siteUrl);
  await createClient();
  expect(createServerClient.mock.calls[0][2].cookieOptions).toEqual({ httpOnly: true, secure });
});

test("writes session cookies and passes on their cache headers", async () => {
  const onCacheHeaders = vi.fn();
  await createClient({ onCacheHeaders });
  const headers = { "Cache-Control": "no-store" };
  createServerClient.mock.calls[0][2].cookies.setAll([{ name: "sb", value: "x", options: { path: "/" } }], headers);

  expect(set).toHaveBeenCalledWith("sb", "x", { path: "/" });
  expect(onCacheHeaders).toHaveBeenCalledWith(headers);
});
