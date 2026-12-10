import { describe, expect, it } from "vitest";
import { isHangul } from "./hangul";

describe("isHangul", () => {
  it("accepts Hangul syllables", () => {
    expect(isHangul("한국어")).toBe(true);
  });

  it("accepts compatibility jamo", () => {
    expect(isHangul("ㄱㅏ")).toBe(true);
  });

  it("rejects Latin and Vietnamese text", () => {
    expect(isHangul("hello")).toBe(false);
    expect(isHangul("tiếng Hàn")).toBe(false);
  });

  it("rejects mixed text and the empty string", () => {
    expect(isHangul("한a")).toBe(false);
    expect(isHangul("")).toBe(false);
  });
});
