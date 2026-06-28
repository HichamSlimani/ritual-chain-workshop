import { RedactedScriptBlock } from "@/components/visual/RedactedScriptBlock";
import { FingerprintPreview } from "@/components/visual/FingerprintPreview";
import { SaltToken } from "@/components/visual/SaltToken";
import type { CommitmentData } from "@/types/domain";

export function CommitEditor({
  commitment,
  onGenerate,
}: {
  commitment?: CommitmentData;
  onGenerate: () => void;
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
      <RedactedScriptBlock revealed answer={commitment?.answer} title="answer.script" />
      <div className="space-y-4">
        <SaltToken salt={commitment?.salt} onGenerate={onGenerate} />
        <FingerprintPreview fingerprint={commitment?.fingerprint} />
        <div className="rounded-lg border border-output/35 bg-output/8 p-4 text-[17px] leading-7 text-bone">
          Save your answer and salt for reveal. Only the fingerprint goes on-chain.
        </div>
      </div>
    </div>
  );
}
