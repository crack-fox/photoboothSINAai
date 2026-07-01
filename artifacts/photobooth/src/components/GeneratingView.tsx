import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export function GeneratingView({
  step,
  imageUrl,
}: {
  step: "analyzing" | "generating" | "rendering";
  imageUrl: string;
}) {
  const [dots, setDots] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((d) => (d.length >= 3 ? "" : d + "."));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  const stepLabels = {
    analyzing: "EXTRACTING FACIAL FEATURES",
    generating: "SYNTHESIZING CINEMATIC SCENE",
    rendering: "APPLYING HOLLYWOOD GRADING",
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center justify-center min-h-[100dvh] w-full bg-black p-6 relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/10 via-black to-black animate-pulse-slow" />

      <div className="relative z-10 flex flex-col items-center max-w-sm w-full">
        <div className="w-32 h-32 md:w-48 md:h-48 rounded-full overflow-hidden border-4 border-primary/20 mb-12 relative">
          <img src={imageUrl} alt="Captured" className="w-full h-full object-cover grayscale opacity-50 mix-blend-luminosity" />
          <div className="absolute inset-0 border-4 border-primary rounded-full animate-[spin_3s_linear_infinite] border-t-transparent border-r-transparent" />
          <div className="absolute inset-0 bg-primary/10 animate-pulse" />
        </div>

        <div className="w-full max-w-xs space-y-6">
          {(["analyzing", "generating", "rendering"] as const).map((s, i) => {
            const isActive = step === s;
            const isPast =
              ["analyzing", "generating", "rendering"].indexOf(step) > i;

            return (
              <div key={s} className="flex items-center gap-4">
                <div
                  className={`w-2 h-2 rounded-full transition-all ${
                    isActive
                      ? "bg-primary shadow-[0_0_10px_rgba(255,176,0,0.8)] scale-150"
                      : isPast
                      ? "bg-primary/50"
                      : "bg-border"
                  }`}
                />
                <div
                  className={`font-mono text-sm tracking-widest transition-colors ${
                    isActive
                      ? "text-primary font-bold"
                      : isPast
                      ? "text-muted-foreground"
                      : "text-muted-foreground/30"
                  }`}
                >
                  {stepLabels[s]}
                  {isActive && <span className="inline-block w-4">{dots}</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}