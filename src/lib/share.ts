export type ShareOutcome = "shared" | "copied" | "cancelled" | "failed";

/**
 * Share via the Web Share API when available, falling back to the clipboard.
 * A user dismissing the native share sheet is reported as "cancelled", not
 * silently turned into a clipboard copy.
 */
export async function shareText(text: string): Promise<ShareOutcome> {
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ text });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
      // Fall through to clipboard for NotAllowedError etc.
    }
  }

  try {
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    return "failed";
  }
}
