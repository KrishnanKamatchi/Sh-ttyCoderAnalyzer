import type { Question } from "@/data/questions";

/** Highest score reachable by picking the top-scoring option on every question. */
export function getMaxScore(questions: readonly Question[]): number {
  return questions.reduce(
    (total, q) => total + Math.max(0, ...q.options.map((o) => o.points)),
    0,
  );
}
