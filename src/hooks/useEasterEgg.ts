import { useCallback, useEffect, useRef } from "react";

/** Arrow-key sequence. No letter keys, since A–D answer questions. */
export const SECRET_KEYS = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
] as const;

/** Taps on the footer 💩 needed, each within TAP_WINDOW_MS of the last. */
export const SECRET_TAPS = 7;
const TAP_WINDOW_MS = 1500;

/**
 * Watches for the easter egg: the arrow sequence on a keyboard, or tapping
 * the footer poop SECRET_TAPS times quickly. Returns the tap handler.
 * `onProgress` gets the tap count so the UI can tease the user.
 */
export function useEasterEgg(onUnlock: () => void, onProgress?: (taps: number) => void) {
  const keyIndex = useRef(0);
  const taps = useRef(0);
  const lastTap = useRef(0);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === SECRET_KEYS[keyIndex.current]) {
        keyIndex.current += 1;
        if (keyIndex.current === SECRET_KEYS.length) {
          keyIndex.current = 0;
          onUnlock();
        }
      } else {
        keyIndex.current = event.key === SECRET_KEYS[0] ? 1 : 0;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onUnlock]);

  return useCallback(() => {
    const now = Date.now();
    taps.current = now - lastTap.current <= TAP_WINDOW_MS ? taps.current + 1 : 1;
    lastTap.current = now;
    if (taps.current >= SECRET_TAPS) {
      taps.current = 0;
      onUnlock();
    } else {
      onProgress?.(taps.current);
    }
  }, [onUnlock, onProgress]);
}
