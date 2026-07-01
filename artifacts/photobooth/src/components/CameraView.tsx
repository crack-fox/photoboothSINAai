import { useEffect, useState } from "react";
import { Camera, SwitchCamera, Upload, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CameraView({ onCapture }: { onCapture: (base64: string) => void }) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [error, setError] = useState("");

  const startCamera = async () => {
    try {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode },
      });
      setStream(newStream);
    } catch (err) {
      setError("Camera access denied or unavailable.");
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [facingMode]);

  // Resize any image to max 512px on longest side before sending to AI.
  // A native 1920×1080 camera frame → ~2MB base64. At 512px → ~30KB base64.
  // Vision API at detail:"low" ignores resolution anyway — this just saves
  // upload bandwidth and any future switch back to detail:"auto".
  const resizeToBase64 = (
    source: HTMLVideoElement | HTMLImageElement,
    sourceWidth: number,
    sourceHeight: number,
    flipH = false,
  ): string => {
    const MAX = 512;
    const scale = Math.min(1, MAX / Math.max(sourceWidth, sourceHeight));
    const w = Math.round(sourceWidth * scale);
    const h = Math.round(sourceHeight * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    if (flipH) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(source as CanvasImageSource, 0, 0, w, h);
    return canvas.toDataURL("image/jpeg", 0.80);
  };

  const capture = () => {
    const video = document.getElementById("video-preview") as HTMLVideoElement;
    if (!video) return;
    const dataUrl = resizeToBase64(
      video,
      video.videoWidth,
      video.videoHeight,
      facingMode === "user",
    );
    onCapture(dataUrl);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      const dataUrl = resizeToBase64(img, img.naturalWidth, img.naturalHeight);
      URL.revokeObjectURL(objectUrl);
      onCapture(dataUrl);
    };
    img.src = objectUrl;
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full p-4 relative">
      <div className="absolute inset-0 bg-black/50 z-[-1]" />
      
      {error ? (
        <div className="text-center p-8 bg-card border border-border rounded-xl shadow-2xl max-w-sm w-full z-10">
          <ImageIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-destructive mb-6 font-medium">{error}</p>
          <label className="flex items-center justify-center gap-2 cursor-pointer bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-3 rounded-md font-semibold transition-colors">
            <Upload className="w-5 h-5" />
            Upload Photo Instead
            <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
          </label>
        </div>
      ) : (
        <div className="w-full max-w-md aspect-[3/4] bg-black rounded-2xl overflow-hidden relative shadow-2xl ring-1 ring-border z-10">
          {stream && (
            <video
              id="video-preview"
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${facingMode === "user" ? "scale-x-[-1]" : ""}`}
              ref={(video) => {
                if (video && !video.srcObject) {
                  video.srcObject = stream;
                }
              }}
            />
          )}
          
          <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/80 to-transparent flex items-center justify-between">
            <label className="cursor-pointer p-3 rounded-full bg-secondary/50 hover:bg-secondary/80 backdrop-blur transition-all">
              <Upload className="w-6 h-6 text-white" />
              <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
            </label>
            
            <button
              onClick={capture}
              className="w-20 h-20 rounded-full border-4 border-primary bg-primary/20 flex items-center justify-center hover:bg-primary/40 transition-all focus:outline-none focus:ring-4 focus:ring-primary/50"
            >
              <div className="w-14 h-14 bg-primary rounded-full shadow-[0_0_20px_rgba(255,176,0,0.6)]" />
            </button>
            
            <button
              onClick={() => setFacingMode(f => f === "user" ? "environment" : "user")}
              className="p-3 rounded-full bg-secondary/50 hover:bg-secondary/80 backdrop-blur transition-all focus:outline-none"
            >
              <SwitchCamera className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}