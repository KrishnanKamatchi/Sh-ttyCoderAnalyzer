import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Question } from "@/data/questions";
import { bossOutcome, capScore, resolveOutcome, type Outcome } from "@/data/results";
import { getMaxScore } from "@/lib/scoring";

/** Delay before advancing, so the clicked answer's feedback is visible. */
export const ADVANCE_DELAY_MS = 300;

export type QuizPhase = "intro" | "question" | "complete";

export interface QuizState {
  phase: QuizPhase;
  /** Zero-based index of the current question (only meaningful in "question"). */
  questionIndex: number;
  currentQuestion: Question | null;
  totalQuestions: number;
  /** Option index picked for each answered question. */
  answers: readonly number[];
  score: number;
  maxScore: number;
  outcome: Outcome | null;
  /** True while waiting to advance; further answers are ignored. */
  isAdvancing: boolean;
  start: () => void;
  /** Answer the current question with the option at this index. */
  answer: (optionIndex: number) => void;
  restart: () => void;
  /** Jump straight to the easter-egg final boss (the only 100% result). */
  unlockBoss: () => void;
}

export function useQuiz(questions: readonly Question[]): QuizState {
  const [answers, setAnswers] = useState<readonly number[]>([]);
  const [started, setStarted] = useState(false);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  // Refs mirror state synchronously so two clicks in the same frame can't
  // both score before React re-renders.
  const lockRef = useRef(false);
  const answersRef = useRef<readonly number[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    lockRef.current = false;
    setIsAdvancing(false);
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const totalQuestions = questions.length;
  const maxScore = useMemo(() => getMaxScore(questions), [questions]);

  const rawScore = useMemo(
    () => answers.reduce((sum, a, i) => sum + (questions[i]?.options[a]?.points ?? 0), 0),
    [answers, questions],
  );
  // Full marks are reserved for the easter egg.
  const score = outcome?.boss ? maxScore : capScore(rawScore, maxScore);

  const questionIndex = started ? answers.length : -1;
  const phase: QuizPhase = !started ? "intro" : outcome ? "complete" : "question";

  const reset = useCallback(
    (begin: boolean) => {
      clearTimer();
      answersRef.current = [];
      setAnswers([]);
      setOutcome(null);
      setStarted(begin);
    },
    [clearTimer],
  );

  const start = useCallback(() => reset(true), [reset]);
  const restart = useCallback(() => reset(false), [reset]);

  const unlockBoss = useCallback(() => {
    clearTimer();
    setStarted(true);
    setOutcome(bossOutcome());
  }, [clearTimer]);

  const answer = useCallback(
    (optionIndex: number) => {
      if (lockRef.current) return;
      const current = answersRef.current;
      const question = questions[current.length];
      if (!question?.options[optionIndex]) return;

      lockRef.current = true;
      setIsAdvancing(true);

      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        lockRef.current = false;
        const next = [...current, optionIndex];
        answersRef.current = next;
        setAnswers(next);
        setIsAdvancing(false);
        if (next.length >= questions.length) {
          const total = next.reduce((sum, a, i) => sum + questions[i].options[a].points, 0);
          const max = getMaxScore(questions);
          setOutcome(resolveOutcome(next, capScore(total, max), Math.random, total >= max));
        }
      }, ADVANCE_DELAY_MS);
    },
    [questions],
  );

  return {
    phase,
    questionIndex,
    currentQuestion: phase === "question" ? questions[questionIndex] ?? null : null,
    totalQuestions,
    answers,
    score,
    maxScore,
    outcome,
    isAdvancing,
    start,
    answer,
    restart,
    unlockBoss,
  };
}
