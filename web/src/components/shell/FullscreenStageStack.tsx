import { AnimatePresence } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Award, Bot, CheckCircle2, FileText, LockKeyhole, Network, WalletCards } from "lucide-react";
import { STAGES } from "@/constants/stages";
import { StageFrame } from "@/components/stages/StageFrame";
import { EvidenceArchiveStage } from "@/components/stages/EvidenceArchiveStage";
import { Button } from "@/components/ui/button";
import { BatchPacketBuilder } from "@/components/visual/BatchPacketBuilder";
import { BountySpecFile } from "@/components/visual/BountySpecFile";
import { CommitEditor } from "@/components/visual/CommitEditor";
import { CompilerBudgetBuffer } from "@/components/visual/CompilerBudgetBuffer";
import { HumanExecutionSlot } from "@/components/visual/HumanExecutionSlot";
import { PhaseSlabMonitor } from "@/components/visual/PhaseSlabMonitor";
import { RedactedScriptBlock } from "@/components/visual/RedactedScriptBlock";
import { RevealComparePanel } from "@/components/visual/RevealComparePanel";
import { RewardOutputLine } from "@/components/visual/RewardOutputLine";
import { RitualAICore } from "@/components/visual/RitualAICore";
import { VerdictOutputFile } from "@/components/visual/VerdictOutputFile";
import { useNullScriptStore } from "@/store/useNullScriptStore";
import { computeCommitmentHash } from "@/utils/hash";
import { truncateAddress } from "@/utils/format";

export function FullscreenStageStack() {
  const store = useNullScriptStore();
  const {
    activeStage,
    aiProcessing,
    bounty,
    connectWallet,
    createBounty,
    finalizeWinner,
    fundAI,
    generateLocalCommitment,
    judgeAll,
    localCommitment,
    networkStatus,
    nextStage,
    prevStage,
    revealAnswer,
    revealMismatch,
    role,
    setActiveStage,
    setOverlay,
    submissions,
    submitCommitment,
    verdict,
    walletAddress,
  } = store;
  const [selectedWinner, setSelectedWinner] = useState<`0x${string}` | undefined>(undefined);
  const wheelLock = useRef(false);

  // Default brief + answer used by the one-tap NullScript flow. The deadlines
  // are millisecond epochs (Ritual block.timestamp is in ms).
  const handleCreate = () => {
    const now = Date.now();
    void createBounty({
      title: "Private Ritual Judge Brief",
      rubric:
        "Score correctness, clarity, implementation detail, and fit for Ritual L1. Only restored (valid) scripts are eligible.",
      reward: 0.01,
      submissionDeadline: now + 6 * 60 * 1000,
      revealDeadline: now + 12 * 60 * 1000,
    });
  };
  const handleGenerate = () =>
    generateLocalCommitment(
      "A sender-bound commit-reveal flow hashes answer, salt, msg.sender, and briefId before public submission.",
    );

  const recomputed = useMemo(() => {
    if (!localCommitment || !bounty) return undefined;
    return computeCommitmentHash({
      answer: localCommitment.answer,
      salt: localCommitment.salt,
      sender: walletAddress ?? "0x0000000000000000000000000000000000000000",
      bountyId: BigInt(bounty.id),
    });
  }, [bounty, localCommitment, walletAddress]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowDown" || event.key === "ArrowRight") nextStage();
      if (event.key === "ArrowUp" || event.key === "ArrowLeft") prevStage();
    };
    const onWheel = (event: WheelEvent) => {
      if (wheelLock.current || Math.abs(event.deltaY) < 24) return;
      wheelLock.current = true;
      if (event.deltaY > 0) nextStage();
      if (event.deltaY < 0) prevStage();
      window.setTimeout(() => {
        wheelLock.current = false;
      }, 720);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("wheel", onWheel);
    };
  }, [nextStage, prevStage]);

  const baseDock = {
    onNext: nextStage,
    onBack: prevStage,
  };

  const stage = STAGES[activeStage];
  const winner = selectedWinner ?? verdict?.recommendedWinner ?? bounty?.winner;

  return (
    <main className="relative min-h-screen overflow-hidden">
      <AnimatePresence mode="wait">
        {stage.key === "access" && (
          <StageFrame
            key={stage.key}
            stage={stage}
            status={networkStatus === "connected" ? "Access granted." : networkStatus === "wrong-network" ? "Wrong network breakpoint." : "Ritual network required."}
            dock={{
              ...baseDock,
              primary: networkStatus === "connected" ? "Access granted" : "Connect wallet",
              note: "Ritual network required.",
              checks: ["Wallet status visible", "Role assigned", "Bounty ID tracked"],
              onPrimary: () => connectWallet(role),
              primaryVariant: networkStatus === "connected" ? "mint" : "primary",
            }}
          >
            <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
              <div className="space-y-4">
                <div className="rounded-lg border border-white/12 bg-void/50 p-5">
                  <p className="text-[20px] font-semibold text-bone">Connect wallet to enter the private review pipeline.</p>
                  <p className="mt-3 text-[18px] leading-8 text-comment">The app opens a locked execution layer. When access is granted, the redaction shutters open and the wallet appears as an access token.</p>
                </div>
                <div className="grid gap-3 md:grid-cols-3">
                  <Button variant="amber" onClick={() => connectWallet("owner")}>Owner</Button>
                  <Button variant="primary" onClick={() => connectWallet("participant")}>Participant</Button>
                  <Button variant="secondary" onClick={() => connectWallet("visitor")}>Visitor</Button>
                </div>
              </div>
              <div className={networkStatus === "wrong-network" ? "animate-pulse" : ""}>
                <RedactedScriptBlock revealed={networkStatus === "connected"} answer={`access token ${truncateAddress(walletAddress)} Ritual pipeline ready`} title="access.layer" danger={networkStatus === "wrong-network"} />
              </div>
            </div>
          </StageFrame>
        )}

        {stage.key === "define" && (
          <StageFrame
            key={stage.key}
            stage={stage}
            status={bounty ? "SPEC LOCKED." : "No bounty created."}
            dock={{
              ...baseDock,
              primary: bounty ? "Open details" : "Create bounty",
              secondary: "Create with confirm",
              note: "Set the rubric before submissions begin.",
              checks: ["Title", "Rubric", "Deadlines", "Reward"],
              onPrimary: bounty ? () => setOverlay("bounty") : handleCreate,
              onSecondary: () => setOverlay("confirm-create"),
            }}
          >
            <BountySpecFile bounty={bounty} />
          </StageFrame>
        )}

        {stage.key === "phase" && (
          <StageFrame
            key={stage.key}
            stage={stage}
            status={`Current phase: ${bounty?.phase ?? "commit"}.`}
            dock={{
              ...baseDock,
              primary: "Bounty details",
              note: "Deadline gates close before the next phase activates.",
              checks: [`Commit count ${submissions.length}`, `Reveal count ${submissions.filter((item) => item.status === "restored").length}`, bounty?.aiFunded ? "AI funded" : "AI not funded"],
              onPrimary: () => setOverlay("bounty"),
            }}
          >
            <div className="grid gap-5 lg:grid-cols-[1fr_0.74fr]">
              <PhaseSlabMonitor phase={bounty?.phase ?? "commit"} />
              <div className="rounded-lg border border-white/12 bg-white/[0.045] p-5">
                <p className="text-[18px] font-semibold text-bone">Bounty state</p>
                <div className="mt-4 grid gap-3">
                  {[
                    ["Bounty ID", bounty?.id ?? "—"],
                    ["Owner", truncateAddress(bounty?.owner)],
                    ["Reward locked", bounty?.reward ?? "—"],
                    ["AI fund", bounty?.aiFunded ? "Ready" : "Not ready"],
                    ["Winner", truncateAddress(bounty?.winner)],
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-center justify-between gap-4 rounded-md border border-white/10 bg-void/40 p-3 text-[17px]">
                      <span className="text-comment">{label}</span>
                      <span className="font-mono text-bone">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </StageFrame>
        )}

        {stage.key === "commit" && (
          <StageFrame
            key={stage.key}
            stage={stage}
            status={localCommitment ? "Fingerprint ready." : "Empty answer."}
            dock={{
              ...baseDock,
              primary: localCommitment ? "Submit commitment" : "Generate fingerprint",
              secondary: "Confirm submit",
              note: "Only the fingerprint goes on-chain.",
              checks: ["Answer local", "Salt generated", "Sender + bounty bound"],
              onPrimary: localCommitment ? submitCommitment : handleGenerate,
              onSecondary: () => setOverlay("confirm-commit"),
            }}
          >
            <CommitEditor commitment={localCommitment} onGenerate={handleGenerate} />
          </StageFrame>
        )}

        {stage.key === "reveal" && (
          <StageFrame
            key={stage.key}
            stage={stage}
            status={revealMismatch ? "Mismatch. Script locked." : localCommitment ? "Fingerprint match confirmed." : "Missing local reveal kit."}
            dock={{
              ...baseDock,
              primary: "Reveal answer",
              note: "Only restored answers are eligible.",
              checks: ["Answer loaded", "Salt loaded", "Fingerprint checked"],
              onPrimary: () => revealAnswer(),
              primaryVariant: revealMismatch ? "danger" : "mint",
            }}
          >
            <RevealComparePanel
              original={localCommitment?.fingerprint}
              recomputed={recomputed}
              matched={!!localCommitment && !revealMismatch}
              answer={localCommitment?.answer}
            />
          </StageFrame>
        )}

        {stage.key === "fund" && (
          <StageFrame
            key={stage.key}
            stage={stage}
            status={bounty?.aiFunded ? "AI BUFFER READY." : "Insufficient AI funding."}
            dock={{
              ...baseDock,
              primary: "Fund AI buffer",
              secondary: "Confirm funding",
              note: "Batch judging requires inference budget.",
              checks: ["Owner action", "Required estimate", "Ready status"],
              onPrimary: fundAI,
              onSecondary: () => setOverlay("confirm-fund"),
              primaryVariant: "mint",
            }}
          >
            <CompilerBudgetBuffer funded={!!bounty?.aiFunded} balance={bounty?.aiFundBalance ?? 0} required={bounty?.requiredAIFund ?? 1.8} />
          </StageFrame>
        )}

        {stage.key === "batch" && (
          <StageFrame
            key={stage.key}
            stage={stage}
            status={aiProcessing ? "Generating AI recommendation." : "Batch packet ready."}
            dock={{
              ...baseDock,
              primary: "Judge all",
              secondary: "Payload details",
              note: "No one-by-one judging.",
              checks: ["Collect restored scripts", "Exclude unrevealed", "Apply rubric"],
              onPrimary: judgeAll,
              onSecondary: () => setOverlay("batch"),
              primaryVariant: "mint",
            }}
          >
            <div className="grid gap-5 lg:grid-cols-[1fr_0.72fr]">
              <BatchPacketBuilder submissions={submissions} />
              <RitualAICore processing={aiProcessing} />
            </div>
          </StageFrame>
        )}

        {stage.key === "verdict" && (
          <StageFrame
            key={stage.key}
            stage={stage}
            status={verdict ? "AI verdict generated." : "Waiting for AI verdict."}
            dock={{
              ...baseDock,
              primary: verdict ? "Open full verdict" : "Run batch judging",
              secondary: "Human reminder",
              note: "This is a recommendation, not the final execution.",
              checks: ["AI Pick", "Ranking", "Summary", "Human required"],
              onPrimary: verdict ? () => setOverlay("verdict") : judgeAll,
              onSecondary: () => setActiveStage(8),
              primaryVariant: "mint",
            }}
          >
            <VerdictOutputFile verdict={verdict} />
          </StageFrame>
        )}

        {stage.key === "execute" && (
          <StageFrame
            key={stage.key}
            stage={stage}
            status={bounty?.finalized ? "Finalized - reward paid." : "Human approval required."}
            dock={{
              ...baseDock,
              primary: "Finalize winner",
              secondary: "Confirm finalization",
              note: "The human owner executes the final result.",
              checks: ["AI reviewed", "Winner selected", "Reward output"],
              onPrimary: () => finalizeWinner(winner as `0x${string}` | undefined),
              onSecondary: () => setOverlay("confirm-finalize"),
              primaryVariant: "amber",
            }}
          >
            <div className="grid gap-5 lg:grid-cols-[1fr_0.86fr]">
              <HumanExecutionSlot recommended={verdict?.recommendedWinner} selected={winner} onExecute={() => finalizeWinner(winner as `0x${string}` | undefined)} />
              <div className="space-y-4">
                <RewardOutputLine reward={bounty?.reward} winner={winner} paid={bounty?.finalized} />
                <div className="rounded-lg border border-white/12 bg-white/[0.045] p-4">
                  <p className="mb-3 text-[17px] font-semibold text-bone">Winner selector</p>
                  <div className="grid gap-2">
                    {submissions.filter((item) => item.eligible).map((submission) => (
                      <button
                        key={submission.id}
                        className="flex items-center justify-between rounded-md border border-white/10 bg-void/40 p-3 text-left text-[16px] text-comment transition hover:border-human/45 hover:text-bone"
                        onClick={() => setSelectedWinner(submission.participant)}
                      >
                        <span className="font-mono">{truncateAddress(submission.participant)}</span>
                        {submission.participant === verdict?.recommendedWinner && <Bot className="h-4 w-4 text-compiler" />}
                        {submission.participant === winner && <Award className="h-4 w-4 text-output" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </StageFrame>
        )}

        {stage.key === "archive" && (
          <StageFrame
            key={stage.key}
            stage={stage}
            status={bounty?.finalized ? "Reward output confirmed." : "Archive preview."}
            dock={{
              ...baseDock,
              primary: "Open bounty",
              secondary: "Reveal kit",
              note: "Every tile carries a clear state label.",
              checks: ["Fingerprints", "Reveal status", "AI pick", "Winner"],
              onPrimary: () => setOverlay("bounty"),
              onSecondary: () => setOverlay("reveal-kit"),
              primaryVariant: "gold",
            }}
          >
            <div className="mb-4 grid gap-3 md:grid-cols-4">
              {[
                { label: "Restored", value: submissions.filter((item) => item.status === "restored").length, icon: CheckCircle2 },
                { label: "Redacted", value: submissions.filter((item) => item.status === "redacted").length, icon: LockKeyhole },
                { label: "Broken", value: submissions.filter((item) => item.status === "broken").length, icon: AlertTriangle },
                { label: "Evidence", value: submissions.length, icon: FileText },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="rounded-lg border border-white/12 bg-white/[0.045] p-4">
                  <Icon className="h-5 w-5 text-syntax" />
                  <p className="mt-2 text-[26px] font-bold text-bone">{value}</p>
                  <p className="text-[16px] text-comment">{label}</p>
                </div>
              ))}
            </div>
            <EvidenceArchiveStage submissions={submissions} />
          </StageFrame>
        )}
      </AnimatePresence>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-void to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-void to-transparent" />
      <div className="fixed bottom-28 left-4 z-40 hidden rounded-lg border border-white/10 bg-void/70 p-3 text-[15px] text-comment backdrop-blur md:block">
        <Network className="mr-2 inline h-4 w-4 text-syntax" />
        Wheel or arrow keys move through stages.
      </div>
      <div className="fixed bottom-28 right-44 z-40 hidden rounded-lg border border-white/10 bg-void/70 p-3 text-[15px] text-comment backdrop-blur md:block">
        <WalletCards className="mr-2 inline h-4 w-4 text-verify" />
        Role-aware controls follow your connected wallet.
      </div>
    </main>
  );
}
