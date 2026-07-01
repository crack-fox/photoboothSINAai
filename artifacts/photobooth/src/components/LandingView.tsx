import { motion } from "framer-motion";
import { Camera } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LandingView({ onStart }: { onStart: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center justify-center min-h-[100dvh] w-full p-6 text-center relative overflow-hidden bg-black"
    >
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-black via-black/80 to-black z-10" />
        {/* We can use a subtle background pattern or image here */}
        <div className="w-full h-full opacity-30 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/20 via-black to-black" />
      </div>

      <div className="relative z-10 flex flex-col items-center max-w-lg">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
        >
          <h1 className="text-5xl md:text-7xl font-serif font-bold text-white mb-4 tracking-tight drop-shadow-lg">
            photobooth<span className="text-primary">SINA</span>.ai
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground font-light mb-12 tracking-wide">
            Step into the studio. Transform into anyone.
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.8, ease: "easeOut" }}
        >
          <Button
            onClick={onStart}
            size="lg"
            className="group relative overflow-hidden rounded-full px-8 py-6 text-lg font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-[0_0_40px_rgba(255,176,0,0.3)] hover:shadow-[0_0_60px_rgba(255,176,0,0.5)] border border-primary/50"
          >
            <span className="relative z-10 flex items-center gap-3">
              <Camera className="w-5 h-5" />
              Enter the Booth
            </span>
            <div className="absolute inset-0 h-full w-full scale-0 rounded-full transition-all duration-300 group-hover:scale-100 group-hover:bg-white/10 z-0" />
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
}