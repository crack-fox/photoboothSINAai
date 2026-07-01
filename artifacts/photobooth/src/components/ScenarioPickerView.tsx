import { motion } from "framer-motion";
import { useListScenarios } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronRight } from "lucide-react";

export function ScenarioPickerView({
  onSelect,
}: {
  onSelect: (scenarioId: string) => void;
}) {
  const { data: scenarios, isLoading } = useListScenarios();

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col min-h-[100dvh] w-full bg-black p-6 md:p-12"
    >
      <div className="max-w-4xl mx-auto w-full">
        <div className="mb-8">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mb-2">
            Select Your Role
          </h2>
          <p className="text-muted-foreground">
            Choose a cinematic scenario for your portrait.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} className="h-40 rounded-xl bg-secondary/50" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {scenarios?.map((scenario, index) => (
              <motion.button
                key={scenario.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => onSelect(scenario.id)}
                className="group relative flex flex-col items-start p-5 text-left bg-card hover:bg-secondary/40 border border-border hover:border-primary/50 rounded-xl transition-all overflow-hidden"
              >
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform origin-bottom-left">
                  {scenario.emoji}
                </div>
                <h3 className="font-serif font-bold text-lg text-white group-hover:text-primary transition-colors">
                  {scenario.name}
                </h3>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {scenario.description}
                </p>
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ChevronRight className="w-5 h-5 text-primary" />
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}