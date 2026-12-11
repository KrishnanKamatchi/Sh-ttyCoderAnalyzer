import type { Question } from "@/data/questions";
import { useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { seededRandom } from "@/lib/pattern";

const OPTION_COLORS = [
  { border: "#FF4D8D", text: "#FF4D8D" },
  { border: "#8A5CFF", text: "#8A5CFF" },
  { border: "#FF8A3D", text: "#FF8A3D" },
  { border: "#3DB4FF", text: "#3DB4FF" },
] as const;

/** One taunt per question; they get meaner as you go. */
const TAUNTS = [
  "Warm-up. Don't embarrass yourself yet. 😈",
  "Still here? Bold. 💀",
  "Your keyboard is already sweating. 😡",
  "We're logging all of this, btw. 🤬",
  "Halfway. Your mom would be disappointed. 💩",
  "Sanity leaking. Please hold. 🫪",
  "THE BUGS CAN SMELL YOUR FEAR ☠️",
  "Your IDE just uninstalled itself 🤬😈",
  "ALMOST THERE YOU ABSOLUTE GREMLIN 💀💩😡",
  "FINAL QUESTION. NO TAKEBACKS. ☠️☠️☠️",
] as const;

interface QuestionCardProps {
  question: Question;
  currentQuestion: number;
  totalQuestions: number;
  /** 0 on the first question, 1 on the last: how unhinged the UI gets. */
  chaosLevel?: number;
  /** Ignore input while the quiz is advancing to the next question. */
  disabled?: boolean;
  onAnswer: (optionIndex: number) => void;
}

export function QuestionCard({
  question,
  currentQuestion,
  totalQuestions,
  chaosLevel = 0,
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
      if (question.options[index]) {
        event.preventDefault();
        onAnswer(index);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [disabled, question, onAnswer]);

  const progress = Math.round(((currentQuestion - 1) / totalQuestions) * 100);
  const sanity = Math.max(0, 100 - Math.round(chaosLevel * 97));

  // Static (non-animated) tilts and offsets: crazy-looking but the text stays
  // crisp. They are seeded by the question so they don't jump on re-render.
  const layout = useMemo(() => {
    const rand = seededRandom(question.id * 7919);
    const spread = (max: number) => (rand() * 2 - 1) * max;
    const tiltMax = 0.5 + chaosLevel * 1.7;
    return {
      cardTilt: (question.id % 2 ? 1 : -1) * (0.5 + chaosLevel * 1.8),
      titleTilt: spread(0.5 + chaosLevel * 1.5),
      options: question.options.map(() => ({
        tilt: spread(tiltMax),
        x: spread(chaosLevel * 18),
      })),
    };
  }, [question, chaosLevel]);

  const taunt = TAUNTS[Math.min(currentQuestion - 1, TAUNTS.length - 1)];

  return (
    <Card
      role="group"
      aria-labelledby={`question-${question.id}-title`}
      className="w-full max-w-3xl border-4 bg-card sharp-glow overflow-visible"
      style={{
        rotate: `${layout.cardTilt}deg`,
        borderColor: `hsl(${330 - chaosLevel * 330} 100% 60%)`,
      }}
    >
      <CardHeader className="comic-sans space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardDescription className="text-muted-foreground text-sm font-bold uppercase tracking-wider">
            💀 Question {currentQuestion} of {totalQuestions} 💀
            <span className="sr-only"> — press A to D to answer</span>
          </CardDescription>
          <span
            aria-hidden="true"
            className={`px-2 py-0.5 text-xs font-black uppercase text-black ${chaosLevel > 0.6 ? "alarm" : "bg-warning-orange"}`}
          >
            🧠 Sanity: {sanity}%
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Quiz progress"
          aria-valuemin={0}
          aria-valuemax={totalQuestions}
          aria-valuenow={currentQuestion - 1}
          className="h-3 w-full border-2 border-foreground/60 bg-muted overflow-hidden"
        >
          <div
            className="h-full transition-[width] duration-300"
            style={{
              width: `${progress}%`,
              background: "repeating-linear-gradient(45deg, hsl(var(--hot-pink)) 0 8px, hsl(var(--warning-orange)) 8px 16px)",
            }}
          />
        </div>
        <p
          className="text-sm md:text-base font-black uppercase"
          style={{ color: `hsl(${45 - chaosLevel * 45} 100% 60%)`, rotate: `${-layout.titleTilt}deg` }}
        >
          {taunt}
        </p>
        <CardTitle
          id={`question-${question.id}-title`}
          className="text-2xl md:text-4xl font-black chaos-text-sharp impact leading-tight"
          style={{ rotate: `${layout.titleTilt}deg` }}
        >
          {question.question}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-5">
        {question.options.map((option, index) => {
          const colors = OPTION_COLORS[index % OPTION_COLORS.length];
          const offset = layout.options[index];

          return (
            <Button
              key={`${question.id}-${index}`}
              disabled={disabled}
              aria-label={`Option ${String.fromCharCode(65 + index)}: ${option.text}`}
              onClick={(e) => {
                onAnswer(index);
                // remove focus so :focus styles don't persist into the next render
                e.currentTarget.blur();
              }}
              variant="outline"
              className="w-full text-left justify-start h-auto p-3 md:p-4 border-4 bg-card hover-shake transition-colors group comic-sans font-bold text-sm md:text-base hover:bg-white/5"
              style={{
                rotate: `${offset.tilt}deg`,
                translate: `${offset.x}px 0`,
                boxShadow: `${4 + chaosLevel * 4}px ${4 + chaosLevel * 4}px 0px rgba(0,0,0,0.6)`,
                borderColor: colors.border,
                minHeight: 56,
              }}
            >
              <div className="flex flex-col md:flex-row items-start md:items-center gap-3 w-full">
                <span
                  aria-hidden="true"
                  className="mr-0 md:mr-2 text-xl md:text-2xl font-black flex-shrink-0"
                  style={{ color: colors.text }}
                >
                  {String.fromCharCode(65 + index)})
                </span>

                <p className="text-foreground whitespace-normal break-words text-left m-0">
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
