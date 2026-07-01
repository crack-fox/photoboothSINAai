import { motion } from "framer-motion";
import { Download, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { GeneratedGif } from "@workspace/api-client-react";

// CSS-only cinematic animation — zero AI cost.
// We use a layered approach:
//   1. Slow ken-burns zoom on the image itself
//   2. A semi-transparent overlay that pulses brightness (simulates flickering light)
//   3. Animated vignette that breathes in/out
// This creates a convincing "living portrait" effect without generating a second frame.
const KEYFRAMES = `
@keyframes kenBurns {
  0%   { transform: scale(1.00) translate(0%, 0%); }
  25%  { transform: scale(1.04) translate(-0.5%, -0.3%); }
  50%  { transform: scale(1.06) translate( 0.3%, -0.5%); }
  75%  { transform: scale(1.04) translate( 0.5%,  0.3%); }
  100% { transform: scale(1.00) translate(0%, 0%); }
}

@keyframes lightFlicker {
  0%   { opacity: 0.00; }
  15%  { opacity: 0.06; }
  30%  { opacity: 0.02; }
  50%  { opacity: 0.08; }
  65%  { opacity: 0.03; }
  80%  { opacity: 0.07; }
  100% { opacity: 0.00; }
}

@keyframes vignetteBreath {
  0%   { box-shadow: inset 0 0 80px  rgba(0,0,0,0.75); }
  50%  { box-shadow: inset 0 0 120px rgba(0,0,0,0.90); }
  100% { box-shadow: inset 0 0 80px  rgba(0,0,0,0.75); }
}

@keyframes scanline {
  0%   { background-position: 0 0; }
  100% { background-position: 0 100%; }
}

.portrait-kenburns {
  animation: kenBurns 8s ease-in-out infinite;
  will-change: transform;
}

.portrait-flicker {
  animation: lightFlicker 3s ease-in-out infinite;
}

.portrait-vignette {
  animation: vignetteBreath 4s ease-in-out infinite;
}
`;

export function AnimatedResultView({
  gif,
  onBack,
}: {
  gif: GeneratedGif;
  onBack: () => void;
}) {
  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = gif.gifUrl;
    a.download = `photoboothSINA-animated-${gif.id}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col min-h-[100dvh] w-full bg-black"
    >
      <style>{KEYFRAMES}</style>

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 z-20 relative">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="text-white hover:bg-white/10"
          data-testid="button-back"
        >
          <ArrowLeft className="w-6 h-6" />
        </Button>

        <span className="text-xs font-mono tracking-widest text-primary/70 uppercase">
          Animated Portrait
        </span>

        <Button
          onClick={handleDownload}
          size="sm"
          className="bg-primary text-primary-foreground hover:bg-primary/90"
          data-testid="button-download-animated"
        >
          <Download className="w-4 h-4 mr-1.5" />
          Save
        </Button>
      </div>

      {/* Portrait */}
      <div className="flex-1 flex items-center justify-center p-4 relative">
        {/* Blurred background glow */}
        <img
          src={gif.gifUrl}
          alt=""
          aria-hidden
          className="absolute inset-0 w-full h-full object-cover opacity-15 blur-2xl scale-110 pointer-events-none"
        />

        <div
          className="portrait-vignette relative w-full max-w-xl aspect-square rounded-sm overflow-hidden shadow-[0_0_60px_rgba(255,176,0,0.12)] ring-1 ring-white/10"
          data-testid="animated-portrait-frame"
        >
          {/* Ken-burns animated image */}
          <img
            src={gif.gifUrl}
            alt="Animated Portrait"
            className="portrait-kenburns w-full h-full object-cover"
          />

          {/* Light flicker overlay */}
          <div className="portrait-flicker absolute inset-0 bg-amber-100 pointer-events-none" />

          {/* Subtle scanline texture */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.04]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.8) 2px, rgba(0,0,0,0.8) 3px)",
              backgroundSize: "100% 3px",
              animation: "scanline 8s linear infinite",
            }}
          />

          {/* Bottom label */}
          <div className="absolute bottom-0 inset-x-0 px-5 py-4 bg-gradient-to-t from-black/90 via-black/30 to-transparent">
            <p className="text-primary font-mono text-xs tracking-[0.2em] uppercase">
              photoboothSINA.ai
            </p>
          </div>

          {/* REC badge */}
          <div className="absolute top-4 right-4">
            <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur px-2.5 py-1 rounded-full border border-white/10">
              <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              <span className="text-white text-[10px] font-mono tracking-widest">REC</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer note */}
      <p className="text-center text-xs text-muted-foreground pb-6 px-4">
        Cinematic animation applied — tap Save to download your portrait
      </p>
    </motion.div>
  );
}
