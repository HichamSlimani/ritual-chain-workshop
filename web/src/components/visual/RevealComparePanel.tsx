import { FingerprintHash } from "@/components/visual/FingerprintHash";
import { RedactedScriptBlock } from "@/components/visual/RedactedScriptBlock";

export function RevealComparePanel({
  original,
  recomputed,
  matched,
  answer,
}: {
  original?: string;
  recomputed?: string;
  matched: boolean;
  answer?: string;
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <FingerprintHash hash={original} label="Original on-chain fingerprint" tone={matched ? "mint" : "syntax"} />
      <FingerprintHash hash={recomputed} label="Recomputed local fingerprint" tone={matched ? "mint" : "danger"} />
      <div className="lg:col-span-2">
        <RedactedScriptBlock revealed={matched} answer={answer} danger={!matched} title={matched ? "restored.script" : "locked.script"} />
      </div>
    </div>
  );
}
