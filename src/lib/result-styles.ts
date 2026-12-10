import type { ResultColor } from "@/data/results";

interface ResultColorClasses {
  /** Thick outer card border. */
  border: string;
  /** Title text color. */
  text: string;
  /** Roast callout: border + translucent background. */
  callout: string;
}

/**
 * Tailwind only generates classes it can find verbatim in source files, so
 * template strings like `border-${color}` never produce CSS. Every class a
 * result color needs is spelled out here instead.
 */
export const RESULT_COLOR_CLASSES: Record<ResultColor, ResultColorClasses> = {
  "mystic-blue": {
    border: "border-mystic-blue",
    text: "text-mystic-blue",
    callout: "border-mystic-blue bg-mystic-blue/20",
  },
  "slime-green": {
    border: "border-slime-green",
    text: "text-slime-green",
    callout: "border-slime-green bg-slime-green/20",
  },
  "neon-purple": {
    border: "border-neon-purple",
    text: "text-neon-purple",
    callout: "border-neon-purple bg-neon-purple/20",
  },
  "rage-orange": {
    border: "border-rage-orange",
    text: "text-rage-orange",
    callout: "border-rage-orange bg-rage-orange/20",
  },
  "toxic-red": {
    border: "border-toxic-red",
    text: "text-toxic-red",
    callout: "border-toxic-red bg-toxic-red/20",
  },
};
