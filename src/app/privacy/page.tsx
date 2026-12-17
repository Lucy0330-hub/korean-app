import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { buildPolicyMarkdown, PRIVACY_POLICY_CONFIG } from "@/lib/privacy/policy";
import { linkClass } from "@/lib/ui/styles";
import { PolicyMarkdown } from "./policy-markdown";

export const metadata: Metadata = {
  title: "Điều khoản và Chính sách quyền riêng tư",
  description:
    "Dữ liệu ứng dụng học tiếng Hàn thu thập, cách sử dụng, nơi lưu trữ và quyền của bạn.",
};

// Read once at module scope: the file never changes between requests, so the page is
// prerendered at build time (see "Prerendering" in the Next.js caching guide).
const policyMarkdown = buildPolicyMarkdown(
  readFileSync(path.join(process.cwd(), "src/content/privacy-policy.vi.md"), "utf8"),
  {
    ...PRIVACY_POLICY_CONFIG,
    contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL,
    requireContactEmail: process.env.VERCEL_ENV === "production",
  },
);

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10 font-sans text-base leading-7 text-zinc-700 sm:px-8 sm:py-16 dark:text-zinc-300">
      <nav aria-label="Điều hướng" className="mb-8">
        <Link href="/" className={linkClass}>
          ← Về trang chủ
        </Link>
      </nav>
      <article>
        <PolicyMarkdown markdown={policyMarkdown} />
      </article>
    </main>
  );
}
