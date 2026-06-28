import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { SafetyConfirmOverlay } from "@/components/overlays/SafetyConfirmOverlay";
import { BatchPacketBuilder } from "@/components/visual/BatchPacketBuilder";
import { VerdictOutputFile } from "@/components/visual/VerdictOutputFile";
import { FingerprintHash } from "@/components/visual/FingerprintHash";
import { useNullScriptStore } from "@/store/useNullScriptStore";
import type { OverlayType } from "@/types/domain";

const confirmOverlays = [
  "confirm-create",
  "confirm-commit",
  "confirm-reveal",
  "confirm-fund",
  "confirm-judge",
  "confirm-finalize",
] as const;

type ConfirmOverlay = (typeof confirmOverlays)[number];
type DetailOverlay = Exclude<OverlayType, ConfirmOverlay>;

function isConfirmOverlay(overlay: OverlayType): overlay is ConfirmOverlay {
  return (confirmOverlays as readonly string[]).includes(overlay);
}

export function AppOverlays() {
  const {
    bounty,
    createBounty,
    finalizeWinner,
    fundAI,
    judgeAll,
    localCommitment,
    overlay,
    revealAnswer,
    setOverlay,
    submitCommitment,
    submissions,
    verdict,
  } = useNullScriptStore();

  if (!overlay) return null;

  if (isConfirmOverlay(overlay)) {
    const handleCreate = () => {
      const now = Date.now();
      return createBounty({
        title: "Private Ritual Judge Brief",
        rubric:
          "Score correctness, clarity, implementation detail, and fit for Ritual L1. Only restored (valid) scripts are eligible.",
        reward: 0.01,
        submissionDeadline: now + 6 * 60 * 1000,
        revealDeadline: now + 12 * 60 * 1000,
      });
    };
    const confirmMap = {
      "confirm-create": handleCreate,
      "confirm-commit": submitCommitment,
      "confirm-reveal": () => revealAnswer(),
      "confirm-fund": fundAI,
      "confirm-judge": judgeAll,
      "confirm-finalize": () => finalizeWinner(),
    } as const;
    return <SafetyConfirmOverlay type={overlay} onConfirm={confirmMap[overlay]} />;
  }

  const details: Record<DetailOverlay, { title: string; body: string }> = {
    bounty: {
      title: "Bounty details",
      body: bounty?.rubric ?? "No bounty created yet. Create a bounty to inspect its details.",
    },
    "reveal-kit": {
      title: "Reveal kit",
      body: "The local answer and salt are required to restore the hidden script.",
    },
    batch: {
      title: "AI batch payload",
      body: "Eligible restored scripts are compiled into one review packet.",
    },
    verdict: {
      title: "Full AI verdict",
      body: "This is a recommendation, not the final execution.",
    },
    help: {
      title: "How NullScript Judge works",
      body: "Hidden script to fingerprint commit to restore reveal to batch compile to AI review to human execution to reward paid.",
    },
  };
  const detail = details[overlay];

  return (
    <Dialog open onOpenChange={(open) => !open && setOverlay(undefined)}>
      <DialogContent title={detail.title}>
        <DialogTitle className="pr-10 text-[34px] font-bold text-bone">{detail.title}</DialogTitle>
        <DialogDescription className="mt-3 text-[18px] leading-8 text-comment">{detail.body}</DialogDescription>
        <div className="mt-6">
          {overlay === "reveal-kit" && (
            <div className="space-y-4">
              <FingerprintHash hash={localCommitment?.fingerprint} label="Original fingerprint" />
              <div className="rounded-lg border border-white/12 bg-white/[0.04] p-4">
                <p className="text-[16px] text-comment">Local salt</p>
                <code className="mt-2 block break-all font-mono text-[16px] text-syntax">{localCommitment?.salt ?? "No salt generated"}</code>
              </div>
            </div>
          )}
          {overlay === "batch" && <BatchPacketBuilder submissions={submissions} />}
          {overlay === "verdict" && <VerdictOutputFile verdict={verdict} />}
          {overlay === "bounty" && (
            <div className="rounded-lg border border-white/12 bg-white/[0.045] p-4 text-[18px] leading-8 text-bone">
              <p>{bounty?.title ?? "No bounty"}</p>
              <p className="mt-2 text-comment">Reward: {bounty?.reward ?? "Unset"}</p>
              <p className="text-comment">Owner: {bounty?.owner ?? "Unset"}</p>
            </div>
          )}
        </div>
        <div className="mt-6 flex justify-end">
          <Button variant="secondary" onClick={() => setOverlay(undefined)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
