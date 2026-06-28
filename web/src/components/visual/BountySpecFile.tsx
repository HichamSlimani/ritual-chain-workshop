import { CheckCircle2, LockKeyhole } from "lucide-react";
import type { Bounty } from "@/types/domain";

export function BountySpecFile({ bounty }: { bounty?: Bounty }) {
  const rows = [
    ["spec.name", bounty?.title ?? "—"],
    ["evaluation.rules", bounty?.rubric ?? "Create a bounty to set the rubric."],
    ["commit.cutoff", bounty?.submissionDeadline ?? "—"],
    ["restore.cutoff", bounty?.revealDeadline ?? "—"],
    ["output.value", bounty?.reward ?? "—"],
  ];

  return (
    <div className="rounded-lg border border-syntax/25 bg-slateCore/75 p-4 shadow-stage">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="font-mono text-[14px] text-syntax">bounty.spec</p>
          <h3 className="mt-1 text-[24px] font-bold text-bone">Editable specification file</h3>
        </div>
        <span className="inline-flex items-center gap-2 rounded-md border border-output/50 px-3 py-1.5 text-[14px] font-bold text-output">
          <LockKeyhole className="h-4 w-4" />
          SPEC LOCKED
        </span>
      </div>
      <div className="space-y-2.5">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-3 rounded-md border border-white/10 bg-white/[0.04] p-3 md:grid-cols-[11rem_1fr_2rem]">
            <span className="font-mono text-[14px] text-comment">{label}</span>
            <span className="text-[16px] leading-6 text-bone">{value}</span>
            <CheckCircle2 className="h-5 w-5 text-verify" />
          </div>
        ))}
      </div>
    </div>
  );
}
