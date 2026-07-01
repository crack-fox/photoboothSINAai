import { motion } from "framer-motion";
import { Download, Share2, RefreshCw, Film } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { GeneratedPhoto } from "@workspace/api-client-react";

export function ResultsGalleryView({
  photo,
  onReset,
  onAnimate,
}: {
  photo: GeneratedPhoto;
  onReset: () => void;
  onAnimate: () => void;
}) {
  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = photo.imageUrl;
    a.download = `photoboothSINA-${photo.id}.jpg`;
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
      <div className="flex-1 relative flex items-center justify-center p-4 md:p-8">
        <div className="absolute inset-0 bg-black/80 backdrop-blur-3xl z-0" />
        <img
          src={photo.imageUrl}
          alt="Generated Portrait"
          className="absolute inset-0 w-full h-full object-cover opacity-20 blur-xl"
        />

        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: "spring", damping: 20, stiffness: 100 }}
          className="relative z-10 w-full max-w-2xl aspect-[3/4] md:aspect-square lg:aspect-[4/5] bg-black rounded-sm shadow-2xl overflow-hidden ring-1 ring-border"
        >
          <img
            src={photo.imageUrl}
            alt="Generated Portrait"
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-0 inset-x-0 p-6 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
            <h2 className="text-3xl font-serif font-bold text-white drop-shadow-lg">
              {photo.scenarioName}
            </h2>
            <p className="text-primary font-mono text-sm tracking-wider mt-1 drop-shadow-md">
              photoboothSINA.ai
            </p>
          </div>
        </motion.div>
      </div>

      <div className="bg-card border-t border-border p-6 z-20">
        <div className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-4">
          <div className="flex gap-2 flex-1">
            <Button
              variant="outline"
              size="lg"
              className="flex-1 bg-secondary/50 border-border hover:bg-secondary text-white"
              onClick={handleDownload}
            >
              <Download className="w-5 h-5 mr-2" />
              Save
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="flex-1 bg-secondary/50 border-border hover:bg-secondary text-white"
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: "My photoboothSINA.ai Portrait",
                    url: window.location.href,
                  });
                }
              }}
            >
              <Share2 className="w-5 h-5 mr-2" />
              Share
            </Button>
          </div>
          
          <Button
            size="lg"
            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_20px_rgba(255,176,0,0.2)] font-semibold"
            onClick={onAnimate}
          >
            <Film className="w-5 h-5 mr-2" />
            Animate Scene
          </Button>

          <Button
            variant="ghost"
            size="lg"
            className="text-muted-foreground hover:text-white"
            onClick={onReset}
          >
            <RefreshCw className="w-5 h-5 mr-2" />
            New
          </Button>
        </div>
      </div>
    </motion.div>
  );
}