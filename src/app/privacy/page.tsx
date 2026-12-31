import type { Metadata } from "next";
import Link from "next/link";
import policySource from "@/content/privacy-policy.vi.md?raw";
import { buildPolicyMarkdown, isContactEmailRequired, PRIVACY_POLICY_CONFIG } from "@/lib/privacy/policy";
import { linkClass } from "@/lib/ui/styles";
import { PolicyMarkdown } from "./policy-markdown";

export const metadata: Metadata = {
  title: "Điều khoản và Chính sách quyền riêng tư",
  description:
    "Dữ liệu ứng dụng học tiếng Hàn thu thập, cách sử dụng, nơi lưu trữ và quyền của bạn.",
};

// The content file is bundled as a string at build time (`?raw` import), so the page
// never reads the disk at runtime and stays correct even if it stops being prerendered.
const policyMarkdown = buildPolicyMarkdown(policySource, {
  ...PRIVACY_POLICY_CONFIG,
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL,
  requireContactEmail: isContactEmailRequired(process.env),
});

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
