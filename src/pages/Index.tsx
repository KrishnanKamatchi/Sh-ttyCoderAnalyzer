import { lazy, Suspense, useCallback, useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { QuestionCard } from "@/components/QuestionCard";
import { ResultCard } from "@/components/ResultCard";
import { ChaosBackground } from "@/components/ChaosBackground";
import { questions } from "@/data/questions";
import { useQuiz } from "@/hooks/useQuiz";
import { SECRET_TAPS, useEasterEgg } from "@/hooks/useEasterEgg";
import { toast } from "sonner";
import { Code2, Github, Trophy } from "lucide-react";

// The selfie modal (canvas + getUserMedia code) is only needed after the quiz,
// so it is split into its own chunk and fetched on demand.
const WebcamCapture = lazy(() =>
  import("@/components/WebcamCapture").then((m) => ({ default: m.WebcamCapture })),
);
const ShareCardDialog = lazy(() =>
  import("@/components/ShareCardDialog").then((m) => ({ default: m.ShareCardDialog })),
);

const Index = () => {
  const quiz = useQuiz(questions);
  const { score, maxScore, outcome } = quiz;
  const result = outcome?.result ?? null;
  const [showWebcam, setShowWebcam] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [selfie, setSelfie] = useState<string | null>(null);

  // 0 on the first question → 1 on the last; the result screen stays unhinged.
  const chaosLevel =
    quiz.phase === "intro"
      ? 0
      : quiz.phase === "complete"
        ? 1
        : quiz.totalQuestions > 1
          ? quiz.questionIndex / (quiz.totalQuestions - 1)
          : 1;

  const startQuiz = () => {
    quiz.start();
    toast.success("Let's see how sh*tty you really are! 🎮");
  };

  const restartQuiz = () => {
    setShowWebcam(false);
    setShowShare(false);
    setSelfie(null);
    quiz.restart();
  };

  const justReload = () => {
    if (quiz.phase === "intro") {
      window.location.reload();
      return;
    }
    toast.warning("You f**king idiot... your progress is gonna be lost in the abyss!");
    window.setTimeout(() => window.location.reload(), 1500);
  };

  const { unlockBoss } = quiz;
  const onEggUnlock = useCallback(() => {
    setShowWebcam(false);
    setShowShare(false);
    setPoopTaps(0);
    unlockBoss();
    window.scrollTo({ top: 0, behavior: "smooth" });
    toast.success("😉 You found it, you sneaky little sh#t. FINAL BOSS UNLOCKED. 👑", { duration: 5000 });
  }, [unlockBoss]);
  // Shown next to the poop, not as a toast: on phones toasts sit at the
  // bottom of the screen right on top of the footer and swallow the taps.
  const [poopTaps, setPoopTaps] = useState(0);
  const onEggProgress = useCallback((taps: number) => setPoopTaps(taps), []);
  const poopHint =
    poopTaps >= SECRET_TAPS - 2
      ? "🔥 it's getting warm, don't stop"
      : poopTaps >= 3
        ? "👀 …the poop noticed you"
        : "";
  const tapPoop = useEasterEgg(onEggUnlock, onEggProgress);

  const shareMessage = outcome?.boss
    ? `I found the secret and beat the FINAL BOSS on the Sh*tty Coder Analyzer: ${maxScore}/${maxScore}, 100% complete. 👑😉 Good luck finding it.\n\n${window.location.origin}`
    : outcome
    ? `I scored ${score}/${maxScore} on the Sh*tty Coder Analyzer! I'm a ${outcome.result.title}! 💩🔥\n\nTake the test: ${window.location.origin}`
    : "";


  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Chaotic animated background — busier with every question */}
      <ChaosBackground level={chaosLevel} />

      {/* Header */}
      <header
        className="border-b-4 border-primary bg-card/80 backdrop-blur-sm sticky top-0 z-40"
        style={{ boxShadow: "0 4px 0px rgba(0,0,0,0.8)" }}
      >
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Code2 className="h-8 w-8 text-primary glitch" aria-hidden="true" />
            <h1
              className="text-2xl md:text-4xl font-black text-primary chaos-text impact"
              style={{ transform: "rotate(-1deg)" }}
            >
              <button type="button" onClick={justReload} aria-label="Sh*ttyCoderAnalyzer — reload the page">💩 Sh*ttyCoderAnalyzer 💩</button>
            </h1>
          </div>
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="text-foreground hover:text-hot-pink hover-shake"
          >
            <a
              href="https://github.com/KrishnanKamatchi/Sh-ttyCoderAnalyzer"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View source on GitHub (opens in a new tab)"
            >
              <Github className="h-6 w-6" aria-hidden="true" />
            </a>
          </Button>
        </div>
      </header>

      {/* Main content */}
      <main className="container mx-auto px-4 py-8 md:py-16 relative z-10">
        <div className="flex flex-col items-center space-y-8">
          {quiz.phase === "intro" && (
            <div className="w-full max-w-3xl space-y-10 text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="space-y-6">
                <h2
                  className="text-5xl md:text-8xl font-black text-primary chaos-text glitch impact uppercase"
                  style={{ transform: "rotate(-2deg)" }}
                >
                  Are You a Sh*tty Coder? 💀
                </h2>
                <p
                  className="text-xl md:text-3xl text-foreground font-black comic-sans"
                  style={{ textShadow: "2px 2px 0px rgba(0,0,0,0.5)" }}
                >
                  Take this brutally offensive quiz to find out! 🔥
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                <div
                  className="p-6 border-4 border-hot-pink bg-card/80 hover-shake rotate-broken"
                  style={{
                    boxShadow: "6px 6px 0px rgba(0,0,0,0.6)",
                    transform: "rotate(1deg)",
                  }}
                >
                  <div className="text-5xl mb-3">🎯</div>
                  <h3 className="text-xl font-black text-hot-pink mb-2 comic-sans">
                    10 Savage AF Questions
                  </h3>
                  <p className="text-sm text-foreground font-bold">
                    From Arch Linux to segfaults, we're roasting EVERYTHING.
                  </p>
                </div>
                <div
                  className="p-6 border-4 border-warning-orange bg-card/80 hover-shake rotate-broken"
                  style={{
                    boxShadow: "6px 6px 0px rgba(0,0,0,0.6)",
                    transform: "rotate(-1deg)",
                  }}
                >
                  <div className="text-5xl mb-3">💀</div>
                  <h3 className="text-xl font-black text-warning-orange mb-2 comic-sans">
                    Brutal F*cking Roasts
                  </h3>
                  <p className="text-sm text-foreground font-bold">
                    Get categorized into hilarious dev disasters. No mercy.
                  </p>
                </div>
                <div
                  className="p-6 border-4 border-cyber-purple bg-card/80 hover-shake rotate-broken"
                  style={{
                    boxShadow: "6px 6px 0px rgba(0,0,0,0.6)",
                    transform: "rotate(0.5deg)",
                  }}
                >
                  <div className="text-5xl mb-3">📸</div>
                  <h3 className="text-xl font-black text-cyber-purple mb-2 comic-sans">
                    Meme Generator
                  </h3>
                  <p className="text-sm text-foreground font-bold">
                    Capture your shame selfie and share it. Do it, coward.
                  </p>
                </div>
              </div>

              <Button
                onClick={startQuiz}
                size="lg"
                className="text-2xl rotate-broken  md:text-4xl px-16 py-10 bg-hot-pink text-black hover:bg-hot-pink/80 font-black border-8 border-hot-pink hover-shake comic-sans "
                style={{ boxShadow: "8px 8px 0px rgba(0,0,0,0.8)" }}
              >
                💩 Take the f*kin test 🖕
              </Button>

              <div className="flex items-center justify-center gap-3 text-base text-muted-foreground font-bold comic-sans">
                <Trophy className="h-5 w-5 text-warning-orange" aria-hidden="true" />
                <span>
                  Over 9000 (Its fake as usual) devs roasted into oblivion...
                </span>
              </div>
            </div>
          )}

          {quiz.currentQuestion && (
            <div
              key={quiz.questionIndex}
              className="w-full flex justify-center slam-in"
              style={
                {
                  "--slam": 1.05 + chaosLevel * 0.35,
                  "--tilt": `${(quiz.questionIndex % 2 ? 1 : -1) * (1 + chaosLevel * 3)}deg`,
                } as CSSProperties
              }
            >
              <div
                className={`w-full flex justify-center ${quiz.isAdvancing ? "chaos-shake" : ""}`}
                style={{ "--shake": `${3 + chaosLevel * 14}px` } as CSSProperties}
              >
                <QuestionCard
                  question={quiz.currentQuestion}
                  currentQuestion={quiz.questionIndex + 1}
                  totalQuestions={quiz.totalQuestions}
                  chaosLevel={chaosLevel}
                  disabled={quiz.isAdvancing}
                  onAnswer={quiz.answer}
                />
              </div>
            </div>
          )}

          {outcome && (
            <ResultCard
              outcome={outcome}
              score={score}
              maxScore={maxScore}
              onRestart={restartQuiz}
              onCapture={() => setShowWebcam(true)}
              onShare={() => setShowShare(true)}
            />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer
        className="border-t-4 border-primary bg-card/80 backdrop-blur-sm mt-20"
        style={{ boxShadow: "0 -4px 0px rgba(0,0,0,0.8)" }}
      >
        <div className="container mx-auto px-4 py-6 text-center">
          <p
            className="text-base text-foreground font-black comic-sans"
            style={{ textShadow: "1px 1px 0px rgba(0,0,0,0.5)" }}
          >
            Made with{" "}
            <button
              type="button"
              onClick={tapPoop}
              aria-label="Poop"
              className="inline-block px-1 active:scale-125 transition-transform cursor-default select-none"
              style={{ touchAction: "manipulation", scale: poopTaps > 0 ? `${1 + poopTaps * 0.12}` : undefined }}
            >
              💩
            </button>{" "}
            by devs, for devs. No f*cks given. No feelings spared.
            18+ only. 🔥
          </p>
          <p aria-live="polite" className="h-5 mt-1 text-sm font-black text-warning-orange comic-sans">
            {poopHint}
          </p>
        </div>
      </footer>

      {/* Webcam Modal */}
      {showWebcam && result && (
        <Suspense fallback={null}>
          <WebcamCapture
            resultText={result.title}
            score={score}
            maxScore={maxScore}
            onClose={() => setShowWebcam(false)}
            onCaptured={setSelfie}
          />
        </Suspense>
      )}

      {/* Share card modal */}
      {showShare && outcome && (
        <Suspense fallback={null}>
          <ShareCardDialog
            outcome={outcome}
            score={score}
            maxScore={maxScore}
            avatar={selfie}
            shareMessage={shareMessage}
            onClose={() => setShowShare(false)}
          />
        </Suspense>
      )}
    </div>
  );
};

export default Index;
