import { describe, expect, it } from "vitest";
import { SECRET_KEYS, SECRET_TAPS } from "@/hooks/useEasterEgg";

describe("easter egg config", () => {
  it("uses no A–D letter keys (those answer questions)", () => {
    for (const key of SECRET_KEYS) expect(key).toMatch(/^Arrow/);
  });

  it("needs several taps so it isn't triggered by accident", () => {
    expect(SECRET_TAPS).toBeGreaterThanOrEqual(5);
  });
});
