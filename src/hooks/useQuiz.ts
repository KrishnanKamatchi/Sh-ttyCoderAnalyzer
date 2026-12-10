import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Question } from "@/data/questions";
import { getResult, type Result } from "@/data/results";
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
  score: number;
  maxScore: number;
  result: Result | null;
  /** True while waiting to advance; further answers are ignored. */
  isAdvancing: boolean;
  start: () => void;
  answer: (points: number) => void;
  restart: () => void;
}

export function useQuiz(questions: readonly Question[]): QuizState {
  const [questionIndex, setQuestionIndex] = useState(-1);
  const [score, setScore] = useState(0);
  const [isAdvancing, setIsAdvancing] = useState(false);

  // Ref mirrors isAdvancing synchronously so two clicks in the same frame
  // can't both score before React re-renders.
  const lockRef = useRef(false);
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

  const phase: QuizPhase =
    questionIndex < 0 ? "intro" : questionIndex >= totalQuestions ? "complete" : "question";

  const start = useCallback(() => {
    clearTimer();
    setScore(0);
    setQuestionIndex(0);
  }, [clearTimer]);

  const restart = useCallback(() => {
    clearTimer();
    setScore(0);
    setQuestionIndex(-1);
  }, [clearTimer]);

  const answer = useCallback(
    (points: number) => {
      if (lockRef.current) return;
      lockRef.current = true;
      setIsAdvancing(true);
      setScore((prev) => prev + points);

      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        lockRef.current = false;
        setIsAdvancing(false);
        setQuestionIndex((prev) => prev + 1);
      }, ADVANCE_DELAY_MS);
    },
    [],
  );

  return {
    phase,
    questionIndex,
    currentQuestion: phase === "question" ? questions[questionIndex] ?? null : null,
    totalQuestions,
    score,
    maxScore,
    result: phase === "complete" ? getResult(score) : null,
    isAdvancing,
    start,
    answer,
    restart,
  };
}
