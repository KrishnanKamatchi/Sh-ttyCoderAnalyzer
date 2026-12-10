import type { Question } from "@/data/questions";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const OPTION_COLOR_ORDER = ["hot-pink", "cyber-purple", "warning-orange", "electric-blue"] as const;
const OPTION_ROTATIONS = [1, -1, 1.5, -0.5] as const;

const OPTION_COLORS = {
  "hot-pink": {
    border: "#FF4D8D",
    text: "#FF4D8D",
    bg: "rgba(255,77,141,0.12)",
  },
  "cyber-purple": {
    border: "#8A5CFF",
    text: "#8A5CFF",
    bg: "rgba(138,92,255,0.12)",
  },
  "warning-orange": {
    border: "#FF8A3D",
    text: "#FF8A3D",
    bg: "rgba(255,138,61,0.12)",
  },
  "electric-blue": {
    border: "#3DB4FF",
    text: "#3DB4FF",
    bg: "rgba(61,180,255,0.12)",
  },
} as const;

interface QuestionCardProps {
  question: Question;
  currentQuestion: number;
  totalQuestions: number;
  /** Ignore input while the quiz is advancing to the next question. */
  disabled?: boolean;
  onAnswer: (points: number) => void;
}

export function QuestionCard({
  question,
  currentQuestion,
  totalQuestions,
  disabled = false,
  onAnswer,
}: QuestionCardProps) {
  // Keyboard shortcuts: A–D (or 1–4) pick an answer.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (disabled || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, [contenteditable]")) return;
      const key = event.key.toLowerCase();
      const index = /^[a-d]$/.test(key) ? key.charCodeAt(0) - 97 : /^[1-4]$/.test(key) ? Number(key) - 1 : -1;
      const option = question.options[index];
      if (option) {
        event.preventDefault();
        onAnswer(option.points);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [disabled, question, onAnswer]);

  const progress = Math.round(((currentQuestion - 1) / totalQuestions) * 100);

  return (
    <Card
      role="group"
      aria-labelledby={`question-${question.id}-title`}
      className="w-full max-w-3xl border-4 border-primary bg-card/80 backdrop-blur-sm broken-glow rotate-broken overflow-hidden"
      style={{ boxShadow: "8px 8px 0px rgba(0,0,0,0.8)" }}
    >
      <CardHeader className="comic-sans">
        <CardDescription className="text-muted-foreground text-sm font-bold uppercase tracking-wider">
          💀 Question {currentQuestion} of {totalQuestions} 💀
          <span className="sr-only"> — press A to D to answer</span>
        </CardDescription>
        <div
          role="progressbar"
          aria-label="Quiz progress"
          aria-valuemin={0}
          aria-valuemax={totalQuestions}
          aria-valuenow={currentQuestion - 1}
          className="h-3 w-full border-2 border-foreground/60 bg-muted overflow-hidden"
        >
          <div
            className="h-full bg-hot-pink transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <CardTitle
          id={`question-${question.id}-title`}
          className="text-2xl md:text-4xl font-black text-primary chaos-text impact"
          style={{ transform: "rotate(-1deg)" }}
        >
          {question.question}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {question.options.map((option, index) => {
          const colorVals = OPTION_COLORS[OPTION_COLOR_ORDER[index % OPTION_COLOR_ORDER.length]];

          const itemKey = `${question.id}-${index}`;

          return (
            <Button
              key={itemKey}
              disabled={disabled}
              aria-label={`Option ${String.fromCharCode(65 + index)}: ${option.text}`}
              onClick={(e) => {
                onAnswer(option.points);
                // remove focus so :focus styles don't persist into the next render
                e.currentTarget.blur();
              }}
              variant="outline"
              className={`w-full text-left justify-start h-auto p-3 md:p-4 border-4 hover-shake transition-all group comic-sans font-bold text-sm md:text-base`}
              style={{
                transform: `rotate(${OPTION_ROTATIONS[index % OPTION_ROTATIONS.length]}deg)`,
                boxShadow: "4px 4px 0px rgba(0,0,0,0.5)",
                borderColor: colorVals.border,
                minHeight: 56,
              }}
            >
              <div className="flex flex-col md:flex-row items-start md:items-center gap-3 w-full">
                <span
                  aria-hidden="true"
                  className="mr-0 md:mr-2 text-xl md:text-2xl font-black flex-shrink-0"
                  style={{ color: colorVals.text }}
                >
                  {String.fromCharCode(65 + index)})
                </span>

                <p className="text-foreground group-hover:text-foreground transition-colors whitespace-normal break-words text-left m-0">
                  {option.text}
                </p>
              </div>
            </Button>
          );
        })}
        <p className="hidden md:block pt-2 text-center text-xs text-muted-foreground font-bold comic-sans">
          Pro tip: smash A / B / C / D on your keyboard like the keyboard warrior you are ⌨️
        </p>
      </CardContent>
    </Card>
  );
}
