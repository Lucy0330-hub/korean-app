import type { Metadata } from "next";
import Link from "next/link";
import { linkClass } from "@/lib/ui/styles";

export const metadata: Metadata = {
  title: "Không tìm thấy trang",
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center font-sans">
      <p className="text-5xl font-semibold text-zinc-500 dark:text-zinc-400">404</p>
      <h1 className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50">Không tìm thấy trang</h1>
      <p className="max-w-md text-zinc-600 dark:text-zinc-400">
        Trang bạn tìm không tồn tại hoặc đã được chuyển đi.
      </p>
      <Link href="/" className={linkClass}>
        Về trang chủ
      </Link>
    </main>
  );
}
