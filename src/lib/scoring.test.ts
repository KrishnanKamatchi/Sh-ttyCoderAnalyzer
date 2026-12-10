import { describe, expect, it } from "vitest";
import { questions } from "@/data/questions";
import { getResult, results, RESULT_COLORS } from "@/data/results";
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
    [120, "🧙 Code Sorcerer Supreme"],
    [121, "📚 StackOverflow Scavenger"],
    [300, "🤖 AI-Sucking Drone"],
    [480, "💥 Prod-Wrecking Psychopath"],
    [600, "💩 Dumpster Fire Dev"],
  ])("maps score %i to %s", (score, title) => {
    expect(getResult(score).title).toBe(title);
  });

  it("falls back to the last result for out-of-range scores", () => {
    expect(getResult(10_000)).toBe(results[results.length - 1]);
  });

  it("has static Tailwind classes for every result color", () => {
    for (const color of RESULT_COLORS) {
      expect(RESULT_COLOR_CLASSES[color].border).toBe(`border-${color}`);
    }
    for (const r of results) expect(RESULT_COLORS).toContain(r.color);
  });
});
