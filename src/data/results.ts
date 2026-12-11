import { answerLetters, patternHash, pickBy } from "@/lib/pattern";

export const RESULT_COLORS = [
  "mystic-blue",
  "slime-green",
  "neon-purple",
  "rage-orange",
  "toxic-red",
] as const;

export type ResultColor = (typeof RESULT_COLORS)[number];

export interface Result {
  readonly minScore: number;
  readonly maxScore: number;
  readonly title: string;
  readonly description: string;
  /** Roast variants; the one shown is picked from the exact answer pattern. */
  readonly roasts: readonly string[];
  readonly emoji: string;
  readonly color: ResultColor;
}

/*
 * Score bands. Ten questions worth 0/20/40/60 pile up around 300 (a bell
 * curve), so equal-width bands sent almost everyone to the middle two
 * results. These cut-offs split the curve into roughly even fifths.
 */
export const results: readonly Result[] = [
  {
    minScore: 0,
    maxScore: 240,
    title: "🧙 Code Sorcerer Supreme",
    description: "You're a f*cking unicorn who actually writes flawless code.",
    roasts: [
      "Well, sh#t, you majestic b#stard, you probably debug in your sleep and jerk off to clean architecture diagrams. Your code’s so perfect it makes us puke. Bet you’re unemployed ‘cause no one can handle your smug a#s. Bow down, you overqualified f*ck. 🪄",
      "You write unit tests for your grocery list, you insufferable wizard. Your PR reviews have made seniors cry in the parking lot. Nobody invites you to happy hour because you'd refactor the bar tab. Touch grass, you immaculate pr*ck. 🧹",
      "Your commit history reads like scripture and your variable names have better grammar than my ex. You're not a dev, you're a f*cking cult leader with a linter. Congrats, you're too good to be liked. 🔮",
    ],
    emoji: "🧙‍♂️",
    color: "mystic-blue",
  },
  {
    minScore: 241,
    maxScore: 280,
    title: "📚 StackOverflow Scavenger",
    description: "You live off stolen code and duct-tape fixes, bro.",
    roasts: [
      "You’re a f*cking pirate, looting StackOverflow like it’s your personal codebase. Your commits are a collage of 'works on my machine' and 'fixed typo'. We get it, bro, you’re surviving, but your GitHub’s a crime scene. Keep stealing, you shady c*nt. 🦴",
      "You've copied the accepted answer so many times the 2011 guy who wrote it should get your salary. You don't know what half your code does, but hey, it compiles. Mostly. You raccoon in a hoodie. 🦝",
      "Your browser history is 90% 'how to center a div' and 10% 'how to center a div 2024'. You're held together by snippets and spite. Rip off one more answer, you thieving goblin. 🧷",
    ],
    emoji: "🧟",
    color: "slime-green",
  },
  {
    minScore: 281,
    maxScore: 320,
    title: "🤖 AI-Sucking Drone",
    description: "You’re basically ChatGPT’s b#tch, pumping out prompts like a pro.",
    roasts: [
      "Holy f*ck, you let AI wipe your a#s while you sip energy drinks. Your code’s just recycled LLM vomit, and you call it 'efficiency'. When the servers go down, you’re screwed, you prompt-pounding p#ssy. Keep kneeling to your robot overlord, bro. 🤖",
      "You say 'please' to the chatbot and 'f*ck off' to your coworkers. Your brain is now a tab-complete button. If the Wi-Fi dies you'll have to learn your own codebase, and we both know that's not happening. 🔌",
      "You don't write code, you write vibes and let the robot clean up. Your résumé says 'prompt engineer' like that's a flex. Skynet's gonna keep you as a pet, you obedient little bot-licker. 🦾",
    ],
    emoji: "🤖",
    color: "neon-purple",
  },
  {
    minScore: 321,
    maxScore: 360,
    title: "💥 Prod-Wrecking Psychopath",
    description: "You treat production like a f*cking pinata and swing.",
    roasts: [
      "You absolute lunatic, yeeting untested sh#t to prod like it’s a game. Your commit messages are ‘oops’, ‘f*ck’, and ‘why’. DevOps has your face on a dartboard. Keep breaking sh#t, you chaotic c#cksucker—your disasters are legendary. 🖕",
      "Your idea of a staging environment is 'prod, but scared'. The on-call rotation has a support group named after you. You hear PagerDuty in your dreams and you f*cking love it. 🚒",
      "You force-push like it's cardio. Half the incident reports at your company start with your username. Rollbacks aren't a feature to you, they're a lifestyle, you deranged deploy goblin. 🧨",
    ],
    emoji: "💥",
    color: "rage-orange",
  },
  {
    minScore: 361,
    maxScore: 600,
    title: "💩 Dumpster Fire Dev",
    description: "Your existence is a bug report, you beautiful catastrophe.",
    roasts: [
      "Mowerf*cker, you’re the reason we have rollbacks and therapy. Your bugs have fan clubs. Tech or non-tech, you’re a walking sh#tshow. Quit coding and sell hotdogs, you glorious f*ck-up. Take a bow, then delete yourself. 🔥",
      "Your code doesn't have bugs, bugs have your code. QA quit. The linter quit. Your rubber duck filed a restraining order. You're not a developer, you're a natural disaster with a keyboard. 🌪️",
      "Every repo you touch needs an exorcism. Your TODO comments are older than some interns. Somewhere a server is crying and it's your fault, you magnificent pile of tech debt. 🗑️",
    ],
    emoji: "💩",
    color: "toxic-red",
  },
];

/** Hidden results unlocked by a specific answer pattern, not by score. */
export const secretResults = {
  buttonMasher: {
    minScore: 0,
    maxScore: 600,
    title: "🫪 Button-Mashing Goblin",
    description: "You picked the same letter TEN times. Did you even read?",
    roasts: [
      "You smashed the same key ten times like a raccoon on a vending machine. You didn't take a quiz, you took a nap with your face on the keyboard. This is exactly how you do code review too, isn't it, you lazy a#s gremlin? 🦝",
    ],
    emoji: "🫪",
    color: "neon-purple",
  },
  patternPsycho: {
    minScore: 0,
    maxScore: 600,
    title: "😈 Pattern-Seeking Psycho",
    description: "A-B-C-D on repeat? You treated a roast quiz like a f*cking puzzle.",
    roasts: [
      "You went A, B, C, D like you were trying to unlock a secret level. Well congrats, you sick f*ck, you found it. You're the type to write a for-loop to answer a personality test. Seek help. Then seek more help. 🧩",
    ],
    emoji: "😈",
    color: "rage-orange",
  },
} as const satisfies Record<string, Result>;

/** Only reachable through the easter egg: the one and only 100% result. */
export const finalBoss: Result = {
  minScore: 0,
  maxScore: 600,
  title: "👑 FINAL BOSS: Sneaky Little Sh#t",
  description: "100% complete. You found the secret, you sneaky little sh#t 😉",
  roasts: [
    "Well, well, well. Look who went digging through the walls like a f*cking raccoon in a server room. You didn't answer questions, you hunted for cheat codes, which tells us EVERYTHING about how you write software: skip the docs, poke the weird thing, pray it does something cool. Your codebase is 40% clever hacks and 60% 'don't touch that, it works and nobody knows why'. You're the dev who reads the minified source to find the hidden API, ships it on a Friday, and then gaslights the on-call engineer into thinking it was always there. Every senior who ever reviewed your PR aged five years and started a farm. You're not a sh*tty coder. You're the FINAL BOSS of sh*tty coders: the one the rest of them pray to when prod is on fire. Congrats, you magnificent menace. Now close the tab and go break something important. 👑💀🔥",
  ],
  emoji: "👑",
  color: "toxic-red",
};

/**
 * Normal play can never reach full marks: the score is capped this many
 * points below the maximum. Only the easter egg awards 100%.
 */
export const FULL_MARKS_GAP = 20;

/** Rare random bonus roasts. */
export const cursedDrops: readonly string[] = [
  "☠️ CURSED DROP: Your git blame now just says 'why'.",
  "💀 CURSED DROP: Every semicolon you ever wrote is being reviewed by a disappointed senior right now.",
  "🤬 CURSED DROP: Your next standup will be 4 hours long and it's about you.",
  "😡 CURSED DROP: npm install will now take 45 minutes. Forever. Just for you.",
  "😈 CURSED DROP: Your rubber duck has started taking notes for HR.",
  "🫪 CURSED DROP: You will dream in YAML tonight. Indented wrong.",
  "💩 CURSED DROP: Your laptop fan just filed for workers' comp.",
];

/** Chance of a cursed drop per finished quiz. */
export const CURSED_DROP_CHANCE = 0.15;

export function getResult(score: number): Result {
  return (
    results.find((r) => score >= r.minScore && score <= r.maxScore) ??
    results[results.length - 1]
  );
}

export interface Outcome {
  readonly result: Result;
  readonly roast: string;
  /** A rare random bonus roast, or null. */
  readonly drop: string | null;
  /** True when a hidden pattern result was unlocked. */
  readonly secret: boolean;
  /** True for the easter-egg final boss (the only 100% result). */
  readonly boss: boolean;
  /** True when the raw score hit full marks and was capped. */
  readonly capped: boolean;
  /** The answers as letters, e.g. "ABDC…". */
  readonly pattern: string;
  /** Stable hash of the answers, used to seed the share card. */
  readonly seed: number;
}

function secretFor(answers: readonly number[]): Result | null {
  if (answers.length < 4) return null;
  if (answers.every((a) => a === answers[0])) return secretResults.buttonMasher;
  if (answers.every((a, i) => a === i % 4)) return secretResults.patternPsycho;
  return null;
}

/**
 * Turn a finished quiz into what the user sees. The result comes from the
 * score (or a secret pattern), the roast is fixed by the exact answers, and a
 * cursed drop is a random extra.
 */
export function resolveOutcome(
  answers: readonly number[],
  score: number,
  random: () => number = Math.random,
  capped = false,
): Outcome {
  const secret = secretFor(answers);
  const result = secret ?? getResult(score);
  const seed = patternHash(answers);
  return {
    result,
    roast: pickBy(result.roasts, patternHash(answers, "roast")),
    drop: random() < CURSED_DROP_CHANCE ? pickBy(cursedDrops, Math.floor(random() * 1e9)) : null,
    secret: secret !== null,
    boss: false,
    capped,
    pattern: answerLetters(answers),
    seed,
  };
}

/** Cap a normal quiz score so it can never reach full marks. */
export function capScore(score: number, maxScore: number): number {
  return Math.min(score, Math.max(0, maxScore - FULL_MARKS_GAP));
}

/** The easter-egg outcome. */
export function bossOutcome(): Outcome {
  return {
    result: finalBoss,
    roast: finalBoss.roasts[0],
    drop: null,
    secret: true,
    boss: true,
    capped: false,
    pattern: "🥚 EASTER EGG",
    seed: 0xb055,
  };
}
