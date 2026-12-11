import { useRef, useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Camera, X, Download } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useDialog } from "@/hooks/useDialog";

interface WebcamCaptureProps {
  resultText: string;
  score: number;
  maxScore: number;
  onClose: () => void;
  /** Called with the finished selfie (PNG data URL) so the share card can use it. */
  onCaptured?: (dataUrl: string) => void;
}

const OVERLAY_HEIGHT = 120;

/** Fake "posting to Reddit" prank shown right after the selfie is taken. */
const PRANK_SUBREDDIT = "r/ShittyCodersExposed";
const PRANK_DURATION_MS = 4800;
const PRANK_STEPS = [
  "📦 Compressing your face…",
  "🏷️ Tagging you as a certified sh*tty coder…",
  `📡 Uploading to ${PRANK_SUBREDDIT}…`,
  "🌍 Making it PUBLIC…",
  "🔔 Notifying your coworkers…",
  "📌 Pinning to the front page…",
] as const;
const PRANK_COMMENTS = [
  "u/segfault_sam: lmao who let this guy near prod 💀",
  "u/null_pointer_nina: I've seen this face in my git blame 😡",
  "u/tabs_not_spaces: ratio + skill issue 🤬",
] as const;

type PrankStage = "off" | "uploading" | "revealed" | "cancelled";

function isCameraSupported(): boolean {
  return typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
}

export function WebcamCapture({ resultText, score, maxScore, onClose, onCaptured }: WebcamCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Kept in a ref so cleanup always sees the live stream, even from a stale closure.
  const streamRef = useRef<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const supported = isCameraSupported();
  const [prank, setPrank] = useState<PrankStage>("off");
  const [prankProgress, setPrankProgress] = useState(0);

  // Drive the fake upload bar, then reveal the joke.
  useEffect(() => {
    if (prank !== "uploading") return;
    const started = performance.now();
    const id = window.setInterval(() => {
      const p = Math.min(100, ((performance.now() - started) / PRANK_DURATION_MS) * 100);
      setPrankProgress(p);
      if (p >= 100) {
        window.clearInterval(id);
        setPrank("revealed");
      }
    }, 80);
    return () => window.clearInterval(id);
  }, [prank]);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setIsStreaming(false);
  }, []);

  // Release the camera if the modal unmounts while streaming.
  useEffect(() => stopCamera, [stopCamera]);

  const startCamera = useCallback(async () => {
    if (!supported) {
      toast.error("Your browser doesn't support camera access.");
      return;
    }
    if (streamRef.current) return;
    setIsStarting(true);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
        audio: false,
      });
      streamRef.current = mediaStream;
      if (videoRef.current) videoRef.current.srcObject = mediaStream;
      setIsStreaming(true);
    } catch (error) {
      const denied = error instanceof DOMException && error.name === "NotAllowedError";
      toast.error(
        denied
          ? "Camera permission denied. Allow it in your browser settings."
          : "Failed to access camera. Is another app using it?",
      );
      console.error("Camera error:", error);
    } finally {
      setIsStarting(false);
    }
  }, [supported]);

  const captureImage = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!video || !canvas || !ctx || video.videoWidth === 0) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Mirror to match the selfie-style preview the user saw.
    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);
    ctx.restore();

    ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
    ctx.fillRect(0, canvas.height - OVERLAY_HEIGHT, canvas.width, OVERLAY_HEIGHT);

    ctx.textAlign = "center";
    ctx.fillStyle = "#00ff00";
    ctx.font = "bold 24px 'Courier New'";
    ctx.fillText(resultText, canvas.width / 2, canvas.height - 80);
    ctx.font = "20px 'Courier New'";
    ctx.fillText(`Score: ${score}/${maxScore}`, canvas.width / 2, canvas.height - 50);
    ctx.font = "16px 'Courier New'";
    ctx.fillStyle = "#ffff00";
    ctx.fillText(window.location.host || "Sh*ttyCoderAnalyzer", canvas.width / 2, canvas.height - 20);

    const dataUrl = canvas.toDataURL("image/png");
    setCapturedImage(dataUrl);
    onCaptured?.(dataUrl);
    stopCamera();
    setPrankProgress(0);
    setPrank("uploading");
  }, [resultText, score, maxScore, stopCamera, onCaptured]);

  const downloadImage = useCallback(() => {
    if (!capturedImage) return;
    const link = document.createElement("a");
    link.download = `shitty-coder-${Date.now()}.png`;
    link.href = capturedImage;
    link.click();
    toast.success("Downloading your shame... 💾");
  }, [capturedImage]);

  const retake = useCallback(() => {
    setPrank("off");
    setCapturedImage(null);
    void startCamera();
  }, [startCamera]);

  const handleClose = useCallback(() => {
    stopCamera();
    onClose();
  }, [stopCamera, onClose]);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useDialog(dialogRef, closeButtonRef, handleClose);

  return (
    <div
      className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="webcam-dialog-title"
        aria-describedby="webcam-dialog-description"
        className="w-full max-w-2xl"
      >
      <Card className="w-full max-w-2xl border-2 border-primary bg-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle id="webcam-dialog-title" className="text-2xl text-primary neon-text">
            📸 Capture Your Shame
          </CardTitle>
          <Button
            variant="ghost"
            size="icon"
            ref={closeButtonRef}
            onClick={handleClose}
            aria-label="Close selfie dialog"
            className="text-foreground hover:text-primary"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className={cn("relative bg-black rounded-lg overflow-hidden border-2 border-primary", prank !== "off" ? "min-h-[26rem]" : "aspect-video")}>
            {/* Video stays mounted so Retake can re-attach a stream immediately. */}
            <video
              ref={videoRef}
              aria-label="Live camera preview"
              autoPlay
              playsInline
              muted
              className={cn("w-full h-full object-cover -scale-x-100", capturedImage && "hidden")}
            />
            <canvas ref={canvasRef} className="hidden" />
            {capturedImage && (
              <img src={capturedImage} alt="Your captured shame selfie with result overlay" className="w-full h-full object-cover" />
            )}
            {prank !== "off" && (
              <PrankOverlay
                stage={prank}
                progress={prankProgress}
                onAbort={() => setPrank("cancelled")}
                onDismiss={() => {
                  setPrank("off");
                  toast.success("Shame captured. It's only on your device. 😈");
                }}
              />
            )}
            {!supported && (
              <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-muted-foreground">
                Camera access isn't available in this browser (it also requires HTTPS).
              </p>
            )}
          </div>

          <div className="flex gap-3" aria-live="polite">
            {!isStreaming && !capturedImage && (
              <Button
                onClick={() => void startCamera()}
                disabled={!supported || isStarting}
                className="flex-1 bg-primary text-black hover:bg-primary/80"
              >
                <Camera className="mr-2 h-5 w-5" />
                {isStarting ? "Starting…" : "Start Camera"}
              </Button>
            )}

            {isStreaming && !capturedImage && (
              <>
                <Button
                  onClick={captureImage}
                  className="flex-1 bg-warning text-black hover:bg-warning/80"
                >
                  <Camera className="mr-2 h-5 w-5" />
                  Capture Shame
                </Button>
                <Button
                  onClick={stopCamera}
                  variant="outline"
                  className="border-destructive text-destructive"
                >
                  Cancel
                </Button>
              </>
            )}

            {capturedImage && prank === "off" && (
              <>
                <Button
                  onClick={downloadImage}
                  className="flex-1 bg-accent text-black hover:bg-accent/80"
                >
                  <Download className="mr-2 h-5 w-5" />
                  Download
                </Button>
                <Button
                  onClick={retake}
                  variant="outline"
                  className="border-primary text-primary"
                >
                  Retake
                </Button>
              </>
            )}
          </div>

          <p id="webcam-dialog-description" className="text-sm text-muted-foreground text-center font-mono">
            💀 Your shame will be immortalized forever
          </p>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}

interface PrankOverlayProps {
  stage: Exclude<PrankStage, "off">;
  progress: number;
  onAbort: () => void;
  onDismiss: () => void;
}

function PrankOverlay({ stage, progress, onAbort, onDismiss }: PrankOverlayProps) {
  const stepIndex = Math.min(PRANK_STEPS.length - 1, Math.floor((progress / 100) * PRANK_STEPS.length));
  const commentCount = progress > 70 ? Math.min(PRANK_COMMENTS.length, Math.floor((progress - 70) / 10) + 1) : 0;

  if (stage === "uploading") {
    return (
      <div
        role="alertdialog"
        aria-live="assertive"
        aria-label="Uploading your selfie"
        className="absolute inset-0 flex flex-col justify-center gap-3 p-4 md:p-6 bg-black/90 border-4 border-angry-red comic-sans"
      >
        <p className="alarm text-black impact text-lg md:text-2xl uppercase text-center px-2 py-1">
          ⚠️ Posting your card publicly ⚠️
        </p>
        <p className="text-foreground font-black text-center text-sm md:text-base">
          Your face + score are going to <span className="text-warning-orange">{PRANK_SUBREDDIT}</span>. Everyone can see it. 🌍
        </p>
        <div className="h-4 w-full border-2 border-foreground bg-muted overflow-hidden">
          <div
            className="h-full"
            style={{
              width: `${progress}%`,
              background: "repeating-linear-gradient(45deg, hsl(var(--angry-red)) 0 10px, hsl(var(--warning-orange)) 10px 20px)",
            }}
          />
        </div>
        <p className="font-mono text-xs md:text-sm text-puke-green">
          {PRANK_STEPS[stepIndex]} {Math.round(progress)}%
        </p>
        <ul className="space-y-1 font-mono text-xs text-muted-foreground min-h-[3.5rem] break-words">
          {PRANK_COMMENTS.slice(0, commentCount).map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <Button onClick={onAbort} className="alarm text-black font-black border-2 border-black hover-shake whitespace-normal h-auto py-3">
          🛑 STOP THE UPLOAD!!!
        </Button>
      </div>
    );
  }

  return (
    <div
      role="alertdialog"
      aria-live="assertive"
      aria-label="Just kidding"
      className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 bg-black/90 border-4 border-puke-green text-center comic-sans"
    >
      <div className="text-6xl" aria-hidden="true">😈</div>
      <p className="impact text-3xl md:text-5xl text-puke-green uppercase">Gotcha, b#tch!</p>
      <p className="text-foreground font-bold text-sm md:text-base">
        {stage === "cancelled" ? "Look at you panicking. 💀 " : ""}
        Nothing was uploaded. There is no subreddit. Your selfie never left this device — download it or don't.
      </p>
      <Button onClick={onDismiss} className="bg-puke-green text-black font-black hover:bg-puke-green/80">
        😮‍💨 Phew. Show me my shame
      </Button>
    </div>
  );
}
