import { useMemo, type CSSProperties } from "react";
import { seededRandom } from "@/lib/pattern";

const EMOJIS = ["☠️", "💀", "💩", "🤬", "😈", "😡", "🫪", "🔥", "🐛", "🖕"] as const;
const WORDS = ["SEGFAULT", "BUG", "404", "NaN", "undefined", "rm -rf", "PANIC", "OOM", "git push -f", "WHY"] as const;

const MARQUEE =
  "☠️ YOUR CODE IS BEING JUDGED 💀 NO TAKEBACKS 💩 PROD IS ON FIRE 🤬 THE LINTER HATES YOU 😈 ";

interface ChaosBackgroundProps {
  /** 0 = calm intro, 1 = full meltdown. */
  level: number;
}

/** Decorative background that gets busier with every question. */
export function ChaosBackground({ level }: ChaosBackgroundProps) {
  const count = Math.round(6 + level * 22);

  const items = useMemo(() => {
    const rand = seededRandom(1337);
    return Array.from({ length: 28 }, (_, i) => {
      const isWord = i % 3 === 2;
      return {
        key: i,
        text: isWord ? WORDS[i % WORDS.length] : EMOJIS[i % EMOJIS.length],
        isWord,
        top: rand() * 95,
        left: rand() * 95,
        size: isWord ? 1.2 + rand() * 1.8 : 2 + rand() * 3.5,
        dx: (rand() * 2 - 1) * 40,
        dy: (rand() * 2 - 1) * 40,
        spin: (rand() * 2 - 1) * 45,
        dur: 2 + rand() * 4,
        hue: Math.round(rand() * 360),
      };
    });
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      {items.slice(0, count).map((item) => (
        <span
          key={item.key}
          className={`absolute chaos-float select-none ${item.isWord ? "impact font-black" : ""}`}
          style={
            {
              top: `${item.top}%`,
              left: `${item.left}%`,
              fontSize: `${item.size}rem`,
              color: `hsl(${item.hue} 100% 60%)`,
              opacity: 0.15 + level * 0.25,
              "--dx": `${item.dx * (0.4 + level)}px`,
              "--dy": `${item.dy * (0.4 + level)}px`,
              "--spin": `${item.spin * (0.4 + level)}deg`,
              "--dur": `${item.dur / (1 + level)}s`,
            } as CSSProperties
          }
        >
          {item.text}
        </span>
      ))}

      {level > 0.3 && <div className="absolute inset-0 scanlines" />}

      {level > 0.5 &&
        [0, 1, 2].slice(0, level > 0.8 ? 3 : 1).map((i) => (
          <div
            key={i}
            className="absolute inset-x-0 top-0 h-3 glitch-bar"
            style={
              {
                background: ["hsl(var(--hot-pink))", "hsl(var(--electric-blue))", "hsl(var(--puke-green))"][i],
                "--bar-y": `${20 + i * 25}vh`,
                "--dur": `${1.8 + i * 0.7}s`,
              } as CSSProperties
            }
          />
        ))}

      {level > 0.6 && (
        <div className="absolute bottom-0 inset-x-0 overflow-hidden bg-black/70 border-y-2 border-angry-red py-1">
          <div className="marquee whitespace-nowrap impact text-angry-red text-lg" style={{ "--dur": `${14 - level * 8}s` } as CSSProperties}>
            {MARQUEE.repeat(6)}
          </div>
        </div>
      )}
    </div>
  );
}
