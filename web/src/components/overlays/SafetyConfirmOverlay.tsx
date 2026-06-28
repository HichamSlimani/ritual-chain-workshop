import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useNullScriptStore } from "@/store/useNullScriptStore";
import type { OverlayType } from "@/types/domain";

const overlayCopy: Record<
  Exclude<OverlayType, "bounty" | "reveal-kit" | "batch" | "verdict" | "help">,
  { title: string; body: string; action: string; checks: string[] }
> = {
  "confirm-create": {
    title: "Create bounty",
    body: "The bounty spec will be locked and the reward funded on-chain.",
    action: "Lock spec",
    checks: ["Rubric set", "Deadlines set", "Reward output set"],
  },
  "confirm-commit": {
    title: "Submit commitment",
    body: "Only the fingerprint enters the public commit layer.",
    action: "Submit fingerprint",
    checks: ["Answer stays local", "Salt saved", "Sender-bound hash"],
  },
  "confirm-reveal": {
    title: "Reveal answer",
    body: "The script restores only when the recomputed fingerprint matches.",
    action: "Reveal restored script",
    checks: ["Original fingerprint loaded", "Salt loaded", "Bounty ID matches"],
  },
  "confirm-fund": {
    title: "Fund AI",
    body: "The owner funds the AI buffer for one batch review.",
    action: "Fund buffer",
    checks: ["Owner role", "Eligible reveals exist", "Budget estimate ready"],
  },
  "confirm-judge": {
    title: "Judge all",
    body: "Ritual AI reviews all eligible restored answers together.",
    action: "Run batch judging",
    checks: ["No one-by-one judging", "Rubric included", "Unrevealed excluded"],
  },
  "confirm-finalize": {
    title: "Finalize winner",
    body: "The human owner signs the final execution result and releases reward.",
    action: "Execute final result",
    checks: ["AI recommendation reviewed", "Winner selected", "Payout preview confirmed"],
  },
};

export function SafetyConfirmOverlay({
  type,
  onConfirm,
}: {
  type: keyof typeof overlayCopy;
  onConfirm: () => void | Promise<void>;
}) {
  const { setOverlay } = useNullScriptStore();
  const copy = overlayCopy[type];

  return (
    <Dialog open onOpenChange={(open) => !open && setOverlay(undefined)}>
      <DialogContent title={copy.title}>
        <div className="pr-10">
          <DialogTitle className="text-[34px] font-bold text-bone">{copy.title}</DialogTitle>
          <DialogDescription className="mt-3 text-[18px] leading-8 text-comment">{copy.body}</DialogDescription>
        </div>
        <div className="mt-6 rounded-lg border border-white/12 bg-white/[0.045] p-4">
          <p className="mb-3 flex items-center gap-2 text-[17px] font-semibold text-bone">
            <AlertTriangle className="h-5 w-5 text-human" />
            Safety checklist
          </p>
          <div className="grid gap-2">
            {copy.checks.map((check) => (
              <span key={check} className="flex items-center gap-2 text-[17px] text-comment">
                <CheckCircle2 className="h-5 w-5 text-verify" />
                {check}
              </span>
            ))}
          </div>
        </div>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={() => setOverlay(undefined)}>
            Cancel
          </Button>
          <Button
            variant={type === "confirm-finalize" ? "amber" : "primary"}
            onClick={async () => {
              await onConfirm();
              setOverlay(undefined);
            }}
          >
            {copy.action}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
