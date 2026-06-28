import { motion } from "motion/react";
import type { ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";
import { StageActionDock } from "@/components/shell/StageActionDock";
import type { StageDefinition } from "@/types/domain";

export function StageFrame({
  stage,
  children,
  status,
  dock,
}: {
  stage: StageDefinition;
  children: ReactNode;
  status: string;
  dock: React.ComponentProps<typeof StageActionDock>;
}) {
  return (
    <motion.section
      className="stage-noise absolute inset-0 flex min-h-screen items-center justify-center overflow-hidden px-4 pb-36 pt-28 md:px-8 md:pb-32 md:pt-28"
      initial={{ opacity: 0, y: 70, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -60, scale: 0.98 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="relative w-full max-w-5xl overflow-hidden rounded-lg border border-white/12 bg-white/[0.065] p-3.5 shadow-stage backdrop-blur-sm md:p-5">
        <div className="mb-3 grid gap-3 lg:grid-cols-[1fr_auto] lg:items-start">
          <div>
            <p className="font-mono text-[14px] text-syntax">Stage {stage.index}. {stage.label}</p>
            <h1 className="mt-1 font-display text-[clamp(34px,4.6vw,48px)] font-extrabold leading-[0.96] text-bone">
              {stage.title}
            </h1>
            <p className="mt-2 max-w-3xl text-[clamp(16px,1.55vw,19px)] leading-7 text-comment">
              {stage.subtitle}
            </p>
          </div>
          <div className="rounded-lg border border-white/12 bg-void/50 p-2.5">
            <p className="flex items-center gap-2 text-[14px] font-semibold text-bone">
              <CheckCircle2 className="h-4 w-4 text-verify" />
              {status}
            </p>
          </div>
        </div>
        {children}
        <StageActionDock {...dock} />
      </div>
    </motion.section>
  );
}
