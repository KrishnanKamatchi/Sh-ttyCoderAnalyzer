import { useRef, useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Camera, X, Download } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface WebcamCaptureProps {
  resultText: string;
  score: number;
  maxScore: number;
  onClose: () => void;
}

const OVERLAY_HEIGHT = 120;

function isCameraSupported(): boolean {
  return typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
}

export function WebcamCapture({ resultText, score, maxScore, onClose }: WebcamCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Kept in a ref so cleanup always sees the live stream, even from a stale closure.
  const streamRef = useRef<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const supported = isCameraSupported();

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

    setCapturedImage(canvas.toDataURL("image/png"));
    stopCamera();
    toast.success("Shame captured successfully! 📸");
  }, [resultText, score, maxScore, stopCamera]);

  const downloadImage = useCallback(() => {
    if (!capturedImage) return;
    const link = document.createElement("a");
    link.download = `shitty-coder-${Date.now()}.png`;
    link.href = capturedImage;
    link.click();
    toast.success("Downloading your shame... 💾");
  }, [capturedImage]);

  const retake = useCallback(() => {
    setCapturedImage(null);
    void startCamera();
  }, [startCamera]);

  const handleClose = useCallback(() => {
    stopCamera();
    onClose();
  }, [stopCamera, onClose]);

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl border-2 border-primary bg-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-2xl text-primary neon-text">
            📸 Capture Your Shame
          </CardTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClose}
            className="text-foreground hover:text-primary"
          >
            <X className="h-6 w-6" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative aspect-video bg-black rounded-lg overflow-hidden border-2 border-primary">
            {/* Video stays mounted so Retake can re-attach a stream immediately. */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={cn("w-full h-full object-cover -scale-x-100", capturedImage && "hidden")}
            />
            <canvas ref={canvasRef} className="hidden" />
            {capturedImage && (
              <img src={capturedImage} alt="Your captured shame selfie with result overlay" className="w-full h-full object-cover" />
            )}
            {!supported && (
              <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-muted-foreground">
                Camera access isn't available in this browser (it also requires HTTPS).
              </p>
            )}
          </div>

          <div className="flex gap-3">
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

            {capturedImage && (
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

          <p className="text-sm text-muted-foreground text-center font-mono">
            💀 Your shame will be immortalized forever
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
