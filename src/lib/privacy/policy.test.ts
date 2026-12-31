import { describe, expect, test } from "vitest";
import contentFile from "@/content/privacy-policy.vi.md?raw";
import {
  buildPolicyMarkdown,
  CONTACT_EMAIL_FALLBACK,
  contactMarkdown,
  formatVietnameseDate,
  isContactEmailRequired,
  PRIVACY_POLICY_CONFIG,
} from "./policy";

describe("formatVietnameseDate", () => {
  test("formats an ISO date as DD/MM/YYYY", () => {
    expect(formatVietnameseDate("2026-12-10")).toBe("10/12/2026");
  });

  test("rejects anything that is not YYYY-MM-DD", () => {
    expect(() => formatVietnameseDate("10/12/2026")).toThrow(/YYYY-MM-DD/);
  });
});

describe("contactMarkdown", () => {
  test("turns a valid email into a mailto link", () => {
    expect(contactMarkdown(" team@example.com ")).toBe(
      "[team@example.com](mailto:team@example.com)",
    );
  });

  test("falls back to a neutral text when no email is configured", () => {
    expect(contactMarkdown(undefined)).toBe(CONTACT_EMAIL_FALLBACK);
    expect(contactMarkdown("   ")).toBe(CONTACT_EMAIL_FALLBACK);
  });

  test("rejects a value that is not an email, so it cannot inject markdown", () => {
    expect(() => contactMarkdown("[click](https://evil.example)")).toThrow(/not a valid email/);
  });

  test.each(["*team*@example.com", "`team`@example.com", "team@exa*mple.com", "a b@example.com"])(
    "rejects markdown characters in %s",
    (email) => {
      expect(() => contactMarkdown(email)).toThrow(/not a valid email/);
    },
  );

  test("escapes underscores so they are not read as italics", () => {
    expect(contactMarkdown("hoc_tieng_han@example.com")).toBe(
      "[hoc\\_tieng\\_han@example.com](mailto:hoc_tieng_han@example.com)",
    );
  });
});

describe("isContactEmailRequired", () => {
  test.each([
    [{ NODE_ENV: "production" }, true], // self-hosted or local production build
    [{ NODE_ENV: "production", VERCEL_ENV: "production" }, true],
    [{ NODE_ENV: "production", VERCEL_ENV: "production", CI: "1" }, true], // Vercel sets CI=1
    [{ NODE_ENV: "production", VERCEL_ENV: "preview", CI: "1" }, false],
    [{ NODE_ENV: "production", VERCEL_ENV: "preview" }, false],
    [{ NODE_ENV: "production", VERCEL_ENV: "development" }, false],
    [{ NODE_ENV: "production", CI: "true" }, false],
    [{ NODE_ENV: "development" }, false],
    [{ NODE_ENV: "test" }, false],
  ])("%o -> %s", (env, expected) => {
    expect(isContactEmailRequired(env)).toBe(expected);
  });
});

describe("buildPolicyMarkdown", () => {
  const values = { ...PRIVACY_POLICY_CONFIG, contactEmail: "team@example.com" };

  test("fills every placeholder in the real content file and drops the editor's note", () => {
    const markdown = buildPolicyMarkdown(contentFile, values);

    expect(markdown).not.toMatch(/\{\{/);
    expect(markdown).not.toContain("<!--");
    expect(markdown.startsWith("# Điều khoản và Chính sách quyền riêng tư")).toBe(true);
    expect(markdown).toContain("_Cập nhật lần cuối: 10/12/2026_");
    expect(markdown).toContain("khu vực Singapore");
    expect(markdown).toContain("**[team@example.com](mailto:team@example.com)**");
  });

  test("keeps exactly one h1 so the page has a single top heading", () => {
    const markdown = buildPolicyMarkdown(contentFile, values);
    expect(markdown.match(/^# /gm)).toHaveLength(1);
  });

  test("fails on an unknown placeholder instead of shipping it", () => {
    expect(() => buildPolicyMarkdown("Hello {{TYPO}}", values)).toThrow(/\{\{TYPO\}\}/);
  });

  test("fails a production build without a contact email", () => {
    expect(() =>
      buildPolicyMarkdown(contentFile, {
        ...PRIVACY_POLICY_CONFIG,
        requireContactEmail: true,
      }),
    ).toThrow(/NEXT_PUBLIC_CONTACT_EMAIL/);
  });
});
