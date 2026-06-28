import { Award, Bot, FileWarning, ShieldCheck } from "lucide-react";
import type { Submission } from "@/types/domain";
import { FingerprintHash } from "@/components/visual/FingerprintHash";
import { truncateAddress } from "@/utils/format";

export function EvidenceTile({ submission }: { submission: Submission }) {
  const statusLabel = {
    redacted: "Redacted Script",
    restored: "Restored Script",
    broken: "Broken Script",
    missing: "Missing Reveal",
  }[submission.status];

  return (
    <article className="rounded-lg border border-white/12 bg-white/[0.045] p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[20px] font-bold text-bone">{statusLabel}</p>
          <p className="font-mono text-[15px] text-comment">{truncateAddress(submission.participant)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-2 rounded-md border border-white/12 px-3 py-2 text-[15px] text-comment">
            <ShieldCheck className="h-4 w-4 text-verify" />
            {submission.eligible ? "Eligible" : "Excluded"}
          </span>
          {submission.aiPick && (
            <span className="inline-flex items-center gap-2 rounded-md border border-compiler/45 px-3 py-2 text-[15px] text-compiler">
              <Bot className="h-4 w-4" />
              AI Pick
            </span>
          )}
          {submission.winner && (
            <span className="inline-flex items-center gap-2 rounded-md border border-output/50 px-3 py-2 text-[15px] text-output">
              <Award className="h-4 w-4" />
              Executed Winner
            </span>
          )}
          {submission.status === "broken" && (
            <span className="inline-flex items-center gap-2 rounded-md border border-breakpoint/45 px-3 py-2 text-[15px] text-breakpoint">
              <FileWarning className="h-4 w-4" />
              Hash mismatch
            </span>
          )}
        </div>
      </div>
      <FingerprintHash hash={submission.commitment} label="Commitment fingerprint" tone={submission.eligible ? "mint" : "syntax"} />
      {submission.answer && (
        <div className="mt-4 rounded-md border border-white/10 bg-void/40 p-4 text-[17px] leading-7 text-bone">
          {submission.answer}
        </div>
      )}
    </article>
  );
}
