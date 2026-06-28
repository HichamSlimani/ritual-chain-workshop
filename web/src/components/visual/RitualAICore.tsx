import { BrainCircuit } from "lucide-react";
import { useEffect, useRef } from "react";
import { scanCompiler } from "@/animations/gsapEffects";

export function RitualAICore({ processing }: { processing: boolean }) {
  const scanRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (processing) scanCompiler(scanRef.current);
  }, [processing]);

  return (
    <div className="relative min-h-64 overflow-hidden rounded-lg border border-compiler/35 bg-void p-6 shadow-compiler">
      <div ref={scanRef} className="absolute inset-y-0 left-1/2 w-24 bg-compiler/20 blur-2xl" />
      <div className="absolute inset-8 rounded-full border border-compiler/20" />
      <div className="absolute inset-14 rounded-full border border-syntax/20" />
      <div className="relative flex min-h-52 flex-col items-center justify-center text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full border border-compiler/50 bg-compiler/12 animate-core-breathe">
          <BrainCircuit className="h-11 w-11 text-compiler" />
        </div>
        <p className="mt-5 text-[28px] font-bold text-bone">Ritual AI Core</p>
        <p className="mt-2 text-[18px] text-comment">
          {processing ? "Generating AI recommendation." : "Ready for one batch review packet."}
        </p>
      </div>
    </div>
  );
}
