import { CheckCircle2 } from "lucide-react";
import type { BountyPhase } from "@/types/domain";
import { cn } from "@/lib/utils";
import { DeadlineGate } from "@/components/visual/DeadlineGate";

const phases: Array<{ key: BountyPhase; label: string; copy: string }> = [
  { key: "commit", label: "Commit", copy: "only fingerprints are public" },
  { key: "reveal", label: "Reveal", copy: "valid answers become readable" },
  { key: "judging", label: "Judging", copy: "AI reviews all valid reveals together" },
  { key: "judged", label: "Judged", copy: "AI verdict ready" },
  { key: "finalized", label: "Finalized", copy: "reward output paid" },
];

export function PhaseSlabMonitor({ phase }: { phase: BountyPhase }) {
  const activeIndex = phases.findIndex((item) => item.key === phase);
  return (
    <div className="grid gap-2">
      {phases.map((item, index) => {
        const active = index === activeIndex;
        const done = index < activeIndex;
        return (
          <div
            key={item.key}
            className={cn(
              "rounded-lg border p-2.5 transition-all duration-500",
              active && "scale-[1.008] border-syntax/60 bg-syntax/12 shadow-stage",
              done && "border-verify/45 bg-verify/8",
              !active && !done && "border-white/10 bg-white/[0.035]",
            )}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[18px] font-bold text-bone">{item.label}</p>
                <p className="mt-0.5 text-[14px] text-comment">{item.copy}</p>
              </div>
              {done && <CheckCircle2 className="h-5 w-5 text-verify" />}
              {active && <span className="rounded-md border border-syntax/50 px-2.5 py-1 text-[13px] text-syntax">ACTIVE</span>}
            </div>
            {active && (
              <div className="mt-2 grid gap-2 md:grid-cols-2">
                <DeadlineGate label="Submission gate" progress={68} active />
                <DeadlineGate label="Reveal gate" progress={42} active={phase === "reveal"} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
