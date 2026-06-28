import type { Submission } from "@/types/domain";
import { truncateAddress } from "@/utils/format";

export function BatchPacketBuilder({ submissions }: { submissions: Submission[] }) {
  const eligible = submissions.filter((submission) => submission.eligible);
  const excluded = submissions.filter((submission) => !submission.eligible);

  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="rounded-lg border border-compiler/30 bg-compiler/8 p-5">
        <p className="text-[16px] font-semibold text-compiler">Batch payload preview</p>
        <div className="mt-4 space-y-3">
          {eligible.map((submission, index) => (
            <div key={submission.id} className="rounded-md border border-white/10 bg-white/[0.045] p-4">
              <p className="font-mono text-[15px] text-comment">script[{index}] {truncateAddress(submission.participant)}</p>
              <p className="mt-2 text-[17px] text-bone">{submission.answer}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-lg border border-redaction/45 bg-redaction/12 p-5">
        <p className="text-[16px] font-semibold text-syntax">Excluded queue</p>
        <div className="mt-4 space-y-3">
          {excluded.map((submission) => (
            <div key={submission.id} className="rounded-md border border-white/10 bg-white/[0.035] p-3 font-mono text-[15px] text-comment">
              {truncateAddress(submission.participant)} / {submission.status}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
