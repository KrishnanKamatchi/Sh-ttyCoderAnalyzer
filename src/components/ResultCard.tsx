import type { Outcome } from "@/data/results";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Share2, Camera, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { RESULT_COLOR_CLASSES } from "@/lib/result-styles";

interface ResultCardProps {
  outcome: Outcome;
  score: number;
  maxScore: number;
  onRestart: () => void;
  onCapture: () => void;
  onShare: () => void;
}

export function ResultCard({ outcome, score, maxScore, onRestart, onCapture, onShare }: ResultCardProps) {
  const { result } = outcome;
  const colors = RESULT_COLOR_CLASSES[result.color];

  return (
    <section aria-live="polite" aria-label="Your quiz result" className="w-full max-w-3xl space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <Card 
        className={cn("border-8 bg-card/90 backdrop-blur-sm rotate-broken", colors.border)}
        style={{ boxShadow: '12px 12px 0px rgba(0,0,0,0.8)' }}
      >
        <CardHeader className="text-center space-y-6 comic-sans">
          {outcome.boss && (
            <div className="space-y-3">
              <p className="mx-auto w-fit bg-yellow-300 text-black impact uppercase px-4 py-2 text-xl md:text-3xl border-4 border-black" style={{ boxShadow: "6px 6px 0 rgba(0,0,0,0.9)", rotate: "-2deg" }}>
                🏆 Final Boss Defeated — 100% Complete 🏆
              </p>
              <div
                role="progressbar"
                aria-label="Completion"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={100}
                className="mx-auto h-5 w-full max-w-md border-2 border-foreground bg-muted overflow-hidden"
              >
                <div className="h-full w-full" style={{ background: "repeating-linear-gradient(45deg, #fde047 0 10px, hsl(var(--warning-orange)) 10px 20px)" }} />
              </div>
            </div>
          )}
          {outcome.secret && !outcome.boss && (
            <p className="mx-auto w-fit alarm text-black impact uppercase px-3 py-1 text-lg">
              🔓 Secret result unlocked
            </p>
          )}
          <div className="text-9xl animate-bounce glitch" aria-hidden="true">{result.emoji}</div>
          <CardTitle className={cn("text-4xl md:text-6xl font-black chaos-text impact uppercase", colors.text)} style={{ transform: 'rotate(-2deg)' }}>
            {result.title}
          </CardTitle>
          <CardDescription className="text-3xl text-foreground font-black comic-sans" style={{ textShadow: '2px 2px 0px rgba(0,0,0,0.5)' }}>
            {outcome.boss ? "👑" : "💀"} Score: {score} / {maxScore} {outcome.boss ? "(100%) 👑" : "💀"}
          </CardDescription>
          {outcome.capped && (
            <p className="text-sm font-bold text-warning-orange">
              You maxed every answer… and still don't get full marks. Nobody does. 580 is the ceiling for mortals. 😈
            </p>
          )}
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="space-y-6 text-center">
            <p className="text-2xl md:text-3xl text-primary font-black comic-sans" style={{ transform: 'rotate(1deg)' }}>
              {result.description}
            </p>
            <div 
              className={cn("p-8 border-4 rotate-broken", colors.callout)}
              style={{ 
                boxShadow: '6px 6px 0px rgba(0,0,0,0.6)',
                transform: 'rotate(-1deg)'
              }}
            >
              <p className="text-lg md:text-xl text-foreground font-bold comic-sans leading-relaxed">
                🔥💀🔥 <span className="font-black uppercase impact">{outcome.boss ? "👑 FINAL BOSS ROAST:" : "GET F*CKING ROASTED:"}</span> {outcome.roast}
              </p>
            </div>
            {outcome.drop && (
              <div
                className="p-5 border-4 border-angry-red bg-black"
                style={{ boxShadow: "6px 6px 0px rgba(0,0,0,0.6)", rotate: "1deg" }}
              >
                <p className="text-xs font-black uppercase tracking-widest text-warning-orange">
                  ⚡ Rare random drop — you got unlucky ⚡
                </p>
                <p className="mt-2 text-lg md:text-xl text-angry-red font-black comic-sans">{outcome.drop}</p>
              </div>
            )}
            <p className="text-xs text-muted-foreground font-mono">
              {outcome.boss
                ? "Unlocked via 🥚 easter egg. Don't tell anyone. Or do. We know who you are. 😉"
                : `Your answer pattern: ${outcome.pattern} — same answers, same roast. 😈`}
            </p>
            {!outcome.boss && (
              <p className="text-xs text-muted-foreground/70 comic-sans italic">
                🤫 Rumor says 100% is impossible… unless the 💩 downstairs likes you.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-8">
            <Button
              onClick={onCapture}
              variant="outline"
              className="w-full border-4 border-cyber-purple text-cyber-purple hover:bg-cyber-purple hover:text-black font-black comic-sans text-lg h-auto py-4"
              style={{ boxShadow: '4px 4px 0px rgba(0,0,0,0.5)', transform: 'rotate(-1deg)' }}
            >
              <Camera className="mr-2 h-6 w-6" aria-hidden="true" />
              📸 Shame Selfie
            </Button>
            <Button
              onClick={onShare}
              variant="outline"
              className="w-full border-4 border-warning-orange text-warning-orange hover:bg-warning-orange hover:text-black font-black comic-sans text-lg h-auto py-4"
              style={{ boxShadow: '4px 4px 0px rgba(0,0,0,0.5)', transform: 'rotate(1deg)' }}
            >
              <Share2 className="mr-2 h-6 w-6" aria-hidden="true" />
              🪪 Share My ID Card
            </Button>
            <Button
              onClick={onRestart}
              variant="outline"
              className="w-full border-4 border-hot-pink text-hot-pink hover:bg-hot-pink hover:text-black font-black comic-sans text-lg h-auto py-4"
              style={{ boxShadow: '4px 4px 0px rgba(0,0,0,0.5)', transform: 'rotate(-0.5deg)' }}
            >
              <RotateCcw className="mr-2 h-6 w-6" aria-hidden="true" />
              🔄 Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
