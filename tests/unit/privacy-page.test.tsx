import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import PrivacyPage from "@/app/privacy/page";
import NotFound from "@/app/not-found";
import { PolicyMarkdown } from "@/app/privacy/policy-markdown";
import { contactMarkdown } from "@/lib/privacy/policy";

// Vitest runs without globals, so Testing Library cannot clean up on its own.
afterEach(cleanup);

describe("/privacy page", () => {
  test("renders the policy with a single h1 and the required sections", () => {
    render(<PrivacyPage />);

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole("heading", { level: 1, name: "Điều khoản và Chính sách quyền riêng tư" }),
    ).toBeDefined();
    for (const name of [
      "1. Dữ liệu chúng tôi thu thập",
      "2. Chúng tôi dùng dữ liệu để làm gì",
      "4. Dữ liệu được lưu ở đâu và ai xử lý",
      "14. Luật áp dụng và liên hệ",
    ]) {
      expect(screen.getByRole("heading", { level: 3, name })).toBeDefined();
    }
    expect(screen.getByText(/Cập nhật lần cuối: \d{2}\/\d{2}\/\d{4}/)).toBeDefined();
  });

  test("renders markdown tables inside a horizontal scroll wrapper", () => {
    render(<PrivacyPage />);

    const tables = screen.getAllByRole("table");
    expect(tables.length).toBeGreaterThanOrEqual(2);
    for (const table of tables) {
      expect(table.parentElement?.className).toContain("overflow-x-auto");
    }
    expect(within(tables[1]).getByRole("cell", { name: "Supabase" })).toBeDefined();

    // Each scrollable table region is focusable and has its own name.
    const regions = screen.getAllByRole("region");
    expect(regions.map((r) => r.getAttribute("tabindex"))).toEqual(regions.map(() => "0"));
    expect(regions.map((r) => r.getAttribute("aria-label"))).toEqual([
      "Bảng: Dữ liệu, Khi nào, Bắt buộc?",
      "Bảng: Nhà cung cấp, Vai trò, Dữ liệu liên quan",
    ]);
  });

  test("has a link back to the home page", () => {
    render(<PrivacyPage />);
    expect(screen.getByRole("link", { name: /Về trang chủ/ }).getAttribute("href")).toBe("/");
  });
});

test("contact email with underscores renders as a plain mailto link, not italics", () => {
  const { container } = render(
    <PolicyMarkdown markdown={`Liên hệ: **${contactMarkdown("hoc_tieng_han@example.com")}**`} />,
  );
  const link = screen.getByRole("link", { name: "hoc_tieng_han@example.com" });
  expect(link.getAttribute("href")).toBe("mailto:hoc_tieng_han@example.com");
  expect(container.querySelector("em")).toBeNull();
});

test("404 page is in Vietnamese and links home", () => {
  render(<NotFound />);
  expect(screen.getByRole("heading", { level: 1, name: "Không tìm thấy trang" })).toBeDefined();
  expect(screen.getByRole("link", { name: "Về trang chủ" }).getAttribute("href")).toBe("/");
});
