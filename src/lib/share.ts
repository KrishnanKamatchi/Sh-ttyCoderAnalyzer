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

/**
 * Share an image file with the Web Share API when the browser supports
 * sharing files. Returns "unsupported" so the caller can fall back to a
 * download.
 */
export async function shareFile(file: File, text: string): Promise<ShareOutcome | "unsupported"> {
  if (typeof navigator.share !== "function" || typeof navigator.canShare !== "function") return "unsupported";
  if (!navigator.canShare({ files: [file] })) return "unsupported";
  try {
    await navigator.share({ files: [file], text });
    return "shared";
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
    return "failed";
  }
}
