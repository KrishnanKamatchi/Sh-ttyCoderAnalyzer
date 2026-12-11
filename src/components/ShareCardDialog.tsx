import { useCallback, useEffect, useRef, useState } from "react";
import { Copy, Download, Share2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Outcome } from "@/data/results";
import { useDialog } from "@/hooks/useDialog";
import { canvasToBlob, renderProfileCard } from "@/lib/profile-card";
import { shareFile, shareText } from "@/lib/share";

interface ShareCardDialogProps {
  outcome: Outcome;
  score: number;
  maxScore: number;
  /** Selfie from the shame-selfie modal, if one was taken. */
  avatar: string | null;
  shareMessage: string;
  onClose: () => void;
}

const DEFAULT_NAME = "Anonymous Sh*tty Coder";

export function ShareCardDialog({ outcome, score, maxScore, avatar, shareMessage, onClose }: ShareCardDialogProps) {
  const [name, setName] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useDialog(dialogRef, closeButtonRef, onClose);

  // Re-render the card (debounced) whenever the name changes.
  useEffect(() => {
    let cancelled = false;
    const id = window.setTimeout(() => {
      renderProfileCard({
        name: name.trim() || DEFAULT_NAME,
        outcome,
        score,
        maxScore,
        avatar,
        site: window.location.host || "Sh*ttyCoderAnalyzer",
      })
        .then((canvas) => {
          if (cancelled) return;
          canvasRef.current = canvas;
          setPreview(canvas.toDataURL("image/png"));
        })
        .catch(() => {
          if (!cancelled) toast.error("Couldn't draw your card. Your browser is as broken as your code. 💀");
        });
    }, 150);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
  }, [name, outcome, score, maxScore, avatar]);

  const download = useCallback(() => {
    if (!preview) return;
    const link = document.createElement("a");
    link.download = `shitty-coder-card-${Date.now()}.png`;
    link.href = preview;
    link.click();
    toast.success("Card downloaded. Post it, coward. 💾");
  }, [preview]);

  const share = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const blob = await canvasToBlob(canvas);
    const file = new File([blob], "shitty-coder-card.png", { type: "image/png" });
    const shared = await shareFile(file, shareMessage);
    if (shared === "unsupported") {
      download();
      const copied = await shareText(shareMessage);
      if (copied === "copied") toast.success("Text copied too. Paste it with the card! 📋");
      return;
    }
    if (shared === "failed") toast.error("Share failed. Download it like a caveman. 📸");
  }, [download, shareMessage]);

  const copyText = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareMessage);
      toast.success("Copied! Share your shame! 📋");
    } catch {
      toast.error("Couldn't copy. Your clipboard hates you too. 🤬");
    }
  }, [shareMessage]);

  return (
    <div
      className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-dialog-title"
        className="w-full max-w-xl my-auto"
      >
        <Card className="w-full border-4 border-warning-orange bg-card" style={{ boxShadow: "10px 10px 0 rgba(0,0,0,0.9)" }}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle id="share-dialog-title" className="text-2xl md:text-3xl text-warning-orange impact uppercase">
              🪪 Your Sh*tty Coder ID
            </CardTitle>
            <Button
              variant="ghost"
              size="icon"
              ref={closeButtonRef}
              onClick={onClose}
              aria-label="Close share card dialog"
              className="text-foreground hover:text-warning-orange"
            >
              <X className="h-6 w-6" aria-hidden="true" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="block comic-sans font-bold text-sm">
              Name on the card (or a fake one, coward)
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={24}
                placeholder={DEFAULT_NAME}
                className="mt-1 w-full border-2 border-warning-orange bg-black px-3 py-2 text-foreground font-bold"
              />
            </label>

            <div className="relative mx-auto w-full max-w-sm aspect-[4/5] bg-black border-2 border-foreground/30">
              {preview ? (
                <img src={preview} alt={`Share card: ${outcome.result.title}, score ${score} of ${maxScore}`} className="w-full h-full" />
              ) : (
                <p className="absolute inset-0 flex items-center justify-center text-muted-foreground font-bold">
                  Printing your shame… 🖨️
                </p>
              )}
            </div>

            {!avatar && (
              <p className="text-xs text-center text-muted-foreground comic-sans">
                Tip: take a 📸 Shame Selfie first and your face goes on the card.
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Button
                onClick={() => void share()}
                disabled={!preview}
                className="bg-warning-orange text-black font-black hover:bg-warning-orange/80"
              >
                <Share2 className="mr-2 h-5 w-5" aria-hidden="true" />
                Share Card
              </Button>
              <Button onClick={download} disabled={!preview} variant="outline" className="border-2 border-hot-pink text-hot-pink font-black">
                <Download className="mr-2 h-5 w-5" aria-hidden="true" />
                Download
              </Button>
              <Button onClick={() => void copyText()} variant="outline" className="border-2 border-electric-blue text-electric-blue font-black">
                <Copy className="mr-2 h-5 w-5" aria-hidden="true" />
                Copy Text
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
