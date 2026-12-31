import { describe, expect, test } from "vitest";
import { safeNext } from "./safe-next";

describe("safeNext", () => {
  test.each(["/", "/profile", "/profile?tab=x&y=1#top", "/reset-password", "/authors", "/a%20b"])(
    "keeps the in-app path %s",
    (path) => {
      expect(safeNext(path)).toBe(path);
    },
  );

  test.each([
    null,
    undefined,
    "",
    "profile",
    "https://evil.test",
    "javascript:alert(1)",
    "//evil.test",
    "///evil.test",
    "/\\evil.test",
    "/\t/evil.test",
    "/\n/evil.test",
    "/.//evil.test",
    "/x/..//evil.test",
    "/%",
  ])("rejects %j", (value) => {
    expect(safeNext(value)).toBeNull();
  });

  test.each(["/sign-in", "/sign-up?error=x", "/auth/confirm?type=email", "/auth/callback", "/%73ign-in", "/x/../sign-in"])(
    "rejects the auth route %s",
    (path) => {
      expect(safeNext(path)).toBeNull();
    },
  );
});
