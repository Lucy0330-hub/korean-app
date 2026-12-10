import { expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import Home from "@/app/page";

test("home page renders the app heading and Korean greeting", () => {
  render(<Home />);
  expect(screen.getByRole("heading", { level: 1, name: "Học tiếng Hàn" })).toBeDefined();
  expect(screen.getByText("안녕하세요")).toBeDefined();
});
