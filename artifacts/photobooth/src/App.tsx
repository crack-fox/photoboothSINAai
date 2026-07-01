import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AnimatePresence } from "framer-motion";
import { useState } from "react";

import { LandingView } from "./components/LandingView";
import { CameraView } from "./components/CameraView";
import { ScenarioPickerView } from "./components/ScenarioPickerView";
import { GeneratingView } from "./components/GeneratingView";
import { ResultsGalleryView } from "./components/ResultsGalleryView";
import { AnimatedResultView } from "./components/AnimatedResultView";

import { useAnalyzePhoto, useGeneratePhoto, useGenerateGif } from "@workspace/api-client-react";
import type { GeneratedPhoto, GeneratedGif, PhotoAnalysis } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

const queryClient = new QueryClient();

type AppState = 
  | "landing"
  | "camera"
  | "scenario"
  | "analyzing"
  | "generating"
  | "rendering"
  | "gallery"
  | "animated";

function PhotoBoothApp() {
  const [state, setState] = useState<AppState>("landing");
  
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<PhotoAnalysis | null>(null);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string | null>(null);
  const [generatedPhoto, setGeneratedPhoto] = useState<GeneratedPhoto | null>(null);
  const [generatedGif, setGeneratedGif] = useState<GeneratedGif | null>(null);

  const { toast } = useToast();

  const analyzeMutation = useAnalyzePhoto();
  const generateMutation = useGeneratePhoto();
  const gifMutation = useGenerateGif();

  const handleCapture = async (base64: string) => {
    setCapturedImage(base64);
    setState("analyzing");
    try {
      const result = await analyzeMutation.mutateAsync({
        data: { imageBase64: base64 }
      });
      setAnalysis(result);
      setState("scenario");
    } catch (err) {
      toast({
        title: "Analysis Failed",
        description: "Could not analyze the photo. Please try again.",
        variant: "destructive"
      });
      setState("camera");
    }
  };

  const handleScenarioSelect = async (scenarioId: string) => {
    if (!analysis) return;
    setSelectedScenarioId(scenarioId);
    setState("generating");
    
    try {
      // Simulate rendering step switch after some time
      const renderTimeout = setTimeout(() => setState("rendering"), 2000);
      
      const photo = await generateMutation.mutateAsync({
        data: {
          personDescription: analysis.description,
          scenarioId: scenarioId,
          style: "cinematic",
          // Pass the actual selfie so the backend uses images.edit() — the model
          // sees the real face pixels and transforms only clothing/background.
          // This gives accurate facial likeness instead of a text-described lookalike.
          referenceImageBase64: capturedImage ?? undefined,
        }
      });
      
      clearTimeout(renderTimeout);
      setGeneratedPhoto(photo);
      setState("gallery");
    } catch (err) {
      toast({
        title: "Generation Failed",
        description: "Could not generate the portrait.",
        variant: "destructive"
      });
      setState("scenario");
    }
  };

  const handleAnimate = async () => {
    if (!generatedPhoto || !selectedScenarioId) return;
    setState("generating"); // Reusing for loading indicator
    
    try {
      const gif = await gifMutation.mutateAsync({
        data: {
          imageUrl: generatedPhoto.imageUrl,
          scenarioId: selectedScenarioId,
          motionStyle: "cinematic"
        }
      });
      setGeneratedGif(gif);
      setState("animated");
    } catch (err) {
      toast({
        title: "Animation Failed",
        description: "Could not animate the portrait.",
        variant: "destructive"
      });
      setState("gallery");
    }
  };

  const handleReset = () => {
    setCapturedImage(null);
    setAnalysis(null);
    setSelectedScenarioId(null);
    setGeneratedPhoto(null);
    setGeneratedGif(null);
    setState("landing");
  };

  return (
    <div className="min-h-[100dvh] bg-black text-white selection:bg-primary/30">
      <AnimatePresence mode="wait">
        {state === "landing" && (
          <LandingView key="landing" onStart={() => setState("camera")} />
        )}
        
        {state === "camera" && (
          <CameraView key="camera" onCapture={handleCapture} />
        )}
        
        {state === "scenario" && (
          <ScenarioPickerView key="scenario" onSelect={handleScenarioSelect} />
        )}
        
        {(state === "analyzing" || state === "generating" || state === "rendering") && (
          <GeneratingView 
            key="generating" 
            step={state as "analyzing" | "generating" | "rendering"} 
            imageUrl={capturedImage || ""} 
          />
        )}
        
        {state === "gallery" && generatedPhoto && (
          <ResultsGalleryView 
            key="gallery" 
            photo={generatedPhoto} 
            onReset={handleReset} 
            onAnimate={handleAnimate} 
          />
        )}

        {state === "animated" && generatedGif && (
          <AnimatedResultView 
            key="animated" 
            gif={generatedGif} 
            onBack={() => setState("gallery")} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={PhotoBoothApp} />
      <Route component={() => (
        <div className="flex h-screen items-center justify-center bg-black text-white">
          <h1 className="text-2xl font-serif text-primary">404 - Not Found</h1>
        </div>
      )} />
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}