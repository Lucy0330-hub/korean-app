import { NextRequest } from "next/server";
import { beforeEach, expect, test, vi } from "vitest";
import { GET, HEAD } from "./route";

const { verifyOtp, createClient } = vi.hoisted(() => ({ verifyOtp: vi.fn(), createClient: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createClient }));

const open = (query: string) => GET(new NextRequest(`http://localhost:3000/auth/confirm${query}`));
const VALID = "?token_hash=abc&type=email";
const LINK_ERROR = "/sign-up?error=link_invalid";

beforeEach(() => {
  vi.spyOn(console, "error").mockReset().mockImplementation(() => {});
  verifyOtp.mockReset().mockResolvedValue({ error: null });
  createClient.mockReset().mockImplementation(async ({ onCacheHeaders }) => {
    onCacheHeaders({ "Cache-Control": "private, no-store", Pragma: "no-cache" });
    return { auth: { verifyOtp } };
  });
});

test("valid link redirects home with the session's no-store headers", async () => {
  const response = await open(VALID);

  expect(verifyOtp).toHaveBeenCalledWith({ token_hash: "abc", type: "email" });
  expect(response.status).toBe(307);
  expect(response.headers.get("location")).toBe("/");
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  expect(response.headers.get("pragma")).toBe("no-cache");
});

test.each([
  ["/profile?tab=x", "/profile?tab=x"],
  ["//evil.test", "/"],
  ["https://evil.test", "/"],
])("next=%s redirects to %s", async (next, location) => {
  const response = await open(`${VALID}&next=${encodeURIComponent(next)}`);
  expect(response.headers.get("location")).toBe(location);
});

test.each(["", "?type=email", "?token_hash=abc", "?token_hash=abc&type=recovery"])(
  "incomplete or unsupported link %j is rejected without calling Supabase",
  async (query) => {
    const response = await open(query);
    expect(response.headers.get("location")).toBe(LINK_ERROR);
    expect(createClient).not.toHaveBeenCalled();
  },
);

test("HEAD does not use up the token", () => {
  expect(HEAD().status).toBe(200);
  expect(createClient).not.toHaveBeenCalled();
});

test("rejected token goes to the link error page and logs only the code", async () => {
  verifyOtp.mockResolvedValue({ error: { code: "otp_expired", message: "secret detail" } });
  const response = await open(VALID);

  expect(response.headers.get("location")).toBe(LINK_ERROR);
  expect(console.error).toHaveBeenCalledExactlyOnceWith("auth/confirm failed:", "otp_expired");
});

test("missing Supabase configuration goes to the link error page", async () => {
  createClient.mockRejectedValue(new Error("URL and Key are required"));
  const response = await open(VALID);
  expect(response.headers.get("location")).toBe(LINK_ERROR);
});
