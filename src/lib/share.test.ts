import { afterEach, describe, expect, it, vi } from "vitest";
import { shareText } from "@/lib/share";

function stubNavigator(nav: Partial<Navigator>) {
  vi.stubGlobal("navigator", nav);
}

afterEach(() => vi.unstubAllGlobals());

describe("shareText", () => {
  it("uses the Web Share API when available", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    stubNavigator({ share } as Partial<Navigator>);
    await expect(shareText("hi")).resolves.toBe("shared");
    expect(share).toHaveBeenCalledWith({ text: "hi" });
  });

  it("reports a dismissed share sheet as cancelled without copying", async () => {
    const writeText = vi.fn();
    stubNavigator({
      share: vi.fn().mockRejectedValue(new DOMException("dismissed", "AbortError")),
      clipboard: { writeText } as unknown as Clipboard,
    } as Partial<Navigator>);
    await expect(shareText("hi")).resolves.toBe("cancelled");
    expect(writeText).not.toHaveBeenCalled();
  });

  it("falls back to the clipboard when sharing is unsupported", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    stubNavigator({ clipboard: { writeText } as unknown as Clipboard });
    await expect(shareText("hi")).resolves.toBe("copied");
    expect(writeText).toHaveBeenCalledWith("hi");
  });

  it("reports failure when both share and clipboard fail", async () => {
    stubNavigator({
      share: vi.fn().mockRejectedValue(new DOMException("nope", "NotAllowedError")),
      clipboard: { writeText: vi.fn().mockRejectedValue(new Error("denied")) } as unknown as Clipboard,
    } as Partial<Navigator>);
    await expect(shareText("hi")).resolves.toBe("failed");
  });
});
