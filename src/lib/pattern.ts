/** Answers as letters, e.g. [0, 2, 1] -> "ACB". */
export function answerLetters(answers: readonly number[]): string {
  return answers.map((i) => String.fromCharCode(65 + i)).join("");
}

/** FNV-1a hash of the answer pattern: same answers, same number. */
export function patternHash(answers: readonly number[], salt = ""): number {
  let hash = 0x811c9dc5;
  const input = `${salt}:${answers.join(",")}`;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Small deterministic PRNG (mulberry32) returning values in [0, 1). */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick an item from a non-empty list using a hash. */
export function pickBy<T>(items: readonly T[], hash: number): T {
  return items[hash % items.length];
}
