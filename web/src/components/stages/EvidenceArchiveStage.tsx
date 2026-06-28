import type { Submission } from "@/types/domain";
import { EvidenceTile } from "@/components/stages/EvidenceTile";

export function EvidenceArchiveStage({ submissions }: { submissions: Submission[] }) {
  return (
    <div className="grid max-h-[54vh] gap-4 overflow-auto pr-2 lg:grid-cols-2">
      {submissions.map((submission) => (
        <EvidenceTile key={submission.id} submission={submission} />
      ))}
    </div>
  );
}
