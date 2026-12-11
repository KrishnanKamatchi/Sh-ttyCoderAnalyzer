import { describe, expect, it } from "vitest";
import { questions } from "@/data/questions";
import { bossOutcome, capScore, cursedDrops, finalBoss, FULL_MARKS_GAP, getResult, resolveOutcome, results, RESULT_COLORS, secretResults } from "@/data/results";
import { RESULT_COLOR_CLASSES } from "@/lib/result-styles";
import { getMaxScore } from "@/lib/scoring";

describe("getMaxScore", () => {
  it("sums the best option of every question", () => {
    expect(
      getMaxScore([
        { id: 1, question: "a", options: [{ text: "x", points: 10 }, { text: "y", points: 30 }] },
        { id: 2, question: "b", options: [{ text: "z", points: 5 }] },
      ]),
    ).toBe(35);
  });

  it("is 0 for an empty quiz", () => {
    expect(getMaxScore([])).toBe(0);
  });

  it("matches the top result band for the real questions", () => {
    expect(getMaxScore(questions)).toBe(results[results.length - 1].maxScore);
  });
});

describe("question data", () => {
  it("has unique ids", () => {
    const ids = questions.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("gives every question between 2 and 4 options (A–D shortcuts)", () => {
    for (const q of questions) {
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      expect(q.options.length).toBeLessThanOrEqual(4);
    }
  });

  it("never awards negative points", () => {
    for (const q of questions) for (const o of q.options) expect(o.points).toBeGreaterThanOrEqual(0);
  });
});

describe("results", () => {
  it("covers every score from 0 to max with no gaps or overlaps", () => {
    const sorted = [...results].sort((a, b) => a.minScore - b.minScore);
    expect(sorted[0].minScore).toBe(0);
    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i].minScore).toBe(sorted[i - 1].maxScore + 1);
    }
  });

  it.each([
    [0, "🧙 Code Sorcerer Supreme"],
    [240, "🧙 Code Sorcerer Supreme"],
    [260, "📚 StackOverflow Scavenger"],
    [300, "🤖 AI-Sucking Drone"],
    [340, "💥 Prod-Wrecking Psychopath"],
    [380, "💩 Dumpster Fire Dev"],
    [600, "💩 Dumpster Fire Dev"],
  ])("maps score %i to %s", (score, title) => {
    expect(getResult(score).title).toBe(title);
  });

  it("falls back to the last result for out-of-range scores", () => {
    expect(getResult(10_000)).toBe(results[results.length - 1]);
  });

  it("spreads random answering across all results (no band above 30%)", () => {
    // Exact distribution of the total over every possible answer combo.
    let dist = new Map<number, number>([[0, 1]]);
    for (const q of questions) {
      const next = new Map<number, number>();
      for (const [total, n] of dist) {
        for (const o of q.options) next.set(total + o.points, (next.get(total + o.points) ?? 0) + n);
      }
      dist = next;
    }
    const all = [...dist.values()].reduce((a, b) => a + b, 0);
    for (const r of results) {
      let n = 0;
      for (const [total, c] of dist) if (total >= r.minScore && total <= r.maxScore) n += c;
      expect(n / all).toBeGreaterThan(0.12);
      expect(n / all).toBeLessThan(0.3);
    }
  });

  it("gives every result at least one roast", () => {
    for (const r of [...results, ...Object.values(secretResults)]) expect(r.roasts.length).toBeGreaterThan(0);
  });

  it("has static Tailwind classes for every result color", () => {
    for (const color of RESULT_COLORS) {
      expect(RESULT_COLOR_CLASSES[color].border).toBe(`border-${color}`);
    }
    for (const r of results) expect(RESULT_COLORS).toContain(r.color);
  });
});

describe("resolveOutcome", () => {
  const never = () => 0.99;

  it("gives the same roast for the same answers", () => {
    const answers = [0, 1, 2, 3, 0, 1, 2, 2, 1, 0];
    expect(resolveOutcome(answers, 300, never).roast).toBe(resolveOutcome(answers, 300, never).roast);
    expect(resolveOutcome(answers, 300, never).pattern).toBe("ABCDABCCBA");
  });

  it("can give different roasts for different patterns in the same band", () => {
    const roasts = new Set<string>();
    for (let i = 0; i < 40; i++) {
      const answers = Array.from({ length: 10 }, (_, j) => (i * 7 + j * 3 + (i >> j)) % 4);
      roasts.add(resolveOutcome(answers, 300, never).roast);
    }
    expect(roasts.size).toBeGreaterThan(1);
  });

  it("unlocks the button-masher secret when every answer is the same letter", () => {
    const out = resolveOutcome(Array(10).fill(2), 400, never);
    expect(out.secret).toBe(true);
    expect(out.result).toBe(secretResults.buttonMasher);
  });

  it("unlocks the pattern secret for A-B-C-D on repeat", () => {
    const out = resolveOutcome([0, 1, 2, 3, 0, 1, 2, 3, 0, 1], 300, never);
    expect(out.result).toBe(secretResults.patternPsycho);
  });

  it("adds a cursed drop only when the dice say so", () => {
    expect(resolveOutcome([0, 1, 1, 2, 3, 0, 2, 1, 0, 3], 280, never).drop).toBeNull();
    const out = resolveOutcome([0, 1, 1, 2, 3, 0, 2, 1, 0, 3], 280, () => 0.01);
    expect(cursedDrops).toContain(out.drop);
  });
});

describe("full marks", () => {
  const max = getMaxScore(questions);

  it("can never be reached by answering normally", () => {
    expect(capScore(max, max)).toBe(max - FULL_MARKS_GAP);
    expect(capScore(max - FULL_MARKS_GAP, max)).toBe(max - FULL_MARKS_GAP);
    expect(capScore(100, max)).toBe(100);
  });

  it("flags a capped run", () => {
    const best = questions.map((q) => q.options.findIndex((o) => o.points === Math.max(...q.options.map((x) => x.points))));
    const out = resolveOutcome(best, capScore(max, max), () => 0.99, true);
    expect(out.capped).toBe(true);
    expect(out.boss).toBe(false);
  });

  it("is only awarded by the easter-egg final boss", () => {
    const boss = bossOutcome();
    expect(boss.boss).toBe(true);
    expect(boss.result).toBe(finalBoss);
    expect(boss.roast).toMatch(/FINAL BOSS/);
    expect(finalBoss.description).toMatch(/sneaky little sh#t 😉/);
  });
});
