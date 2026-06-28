import { Check, LockKeyhole } from "lucide-react";
import { motion } from "motion/react";
import { STAGES } from "@/constants/stages";
import { useNullScriptStore } from "@/store/useNullScriptStore";
import { cn } from "@/lib/utils";

function getNodeStatus(stage: number, activeStage: number) {
  if (stage < activeStage) return "done";
  if (stage === activeStage) return "active";
  if (stage <= activeStage + 1) return "ready";
  return "locked";
}

export function FloatingStageMinimap() {
  const { activeStage, setActiveStage } = useNullScriptStore();

  return (
    <nav
      className="fixed bottom-4 right-4 z-50 h-20 w-[min(90vw,320px)] rounded-full border border-white/12 bg-void/78 p-2.5 shadow-stage backdrop-blur-md md:bottom-5 md:right-5 md:h-[7.5rem] md:w-[7.5rem] md:rounded-full"
      aria-label="Stage minimap"
    >
      <div className="relative hidden h-full w-full md:block">
        {STAGES.map((stage) => {
          const angle = (stage.index / STAGES.length) * Math.PI * 2 - Math.PI / 2;
          const radius = 45;
          const x = 52 + Math.cos(angle) * radius;
          const y = 52 + Math.sin(angle) * radius;
          const status = getNodeStatus(stage.index, activeStage);
          const isActive = status === "active";
          return (
            <button
              key={stage.key}
              className={cn(
                "absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border text-[13px] font-bold transition",
                status === "done" && "border-verify/70 bg-verify/14 text-verify",
                status === "active" && "border-syntax bg-syntax/20 text-bone shadow-stage",
                status === "ready" && "border-white/20 bg-white/8 text-comment",
                status === "locked" && "border-white/10 bg-white/[0.035] text-comment/60",
              )}
              style={{ left: x, top: y }}
              onClick={() => setActiveStage(stage.index)}
              title={stage.label}
              aria-label={`Jump to ${stage.label}`}
            >
              {isActive && (
                <motion.span
                  className="absolute inset-[-6px] rounded-full border border-syntax/40"
                  animate={{ scale: [1, 1.35, 1], opacity: [0.8, 0, 0.8] }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                />
              )}
              {status === "done" ? <Check className="h-4 w-4" /> : status === "locked" ? <LockKeyhole className="h-3.5 w-3.5" /> : stage.index}
            </button>
          );
        })}
        <div className="absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/12 bg-white/[0.045] text-center font-mono text-[14px] leading-8 text-syntax">
          {activeStage}
        </div>
      </div>
      <div className="flex h-full items-center gap-2 overflow-x-auto md:hidden">
        {STAGES.map((stage) => (
          <button
            key={stage.key}
            className={cn(
              "h-10 min-w-10 rounded-full border text-[14px] font-bold",
              activeStage === stage.index
                ? "border-syntax bg-syntax/20 text-bone"
                : stage.index < activeStage
                  ? "border-verify/70 text-verify"
                  : "border-white/12 text-comment",
            )}
            onClick={() => setActiveStage(stage.index)}
            aria-label={`Jump to ${stage.label}`}
          >
            {stage.index}
          </button>
        ))}
      </div>
    </nav>
  );
}
