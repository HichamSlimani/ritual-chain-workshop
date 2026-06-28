import type { StageDefinition } from "@/types/domain";

export const STAGES: StageDefinition[] = [
  {
    index: 0,
    key: "access",
    label: "Access",
    title: "Access Layer",
    subtitle: "Connect wallet to enter the private review pipeline.",
  },
  {
    index: 1,
    key: "define",
    label: "Define",
    title: "Bounty Spec",
    subtitle: "Define the bounty spec and lock the reward output.",
  },
  {
    index: 2,
    key: "phase",
    label: "Phase",
    title: "Phase Monitor",
    subtitle: "Track commit, reveal, judging, judged, and finalized states.",
  },
  {
    index: 3,
    key: "commit",
    label: "Commit",
    title: "Fingerprint Commit",
    subtitle: "Submit the fingerprint, not the answer.",
  },
  {
    index: 4,
    key: "reveal",
    label: "Reveal",
    title: "Restore Reveal",
    subtitle: "Reveal restores the script only if the fingerprint matches.",
  },
  {
    index: 5,
    key: "fund",
    label: "Fund",
    title: "AI Budget",
    subtitle: "Fund the AI review buffer for one batch recommendation.",
  },
  {
    index: 6,
    key: "batch",
    label: "Batch",
    title: "Batch Compile",
    subtitle: "All restored answers are reviewed together.",
  },
  {
    index: 7,
    key: "verdict",
    label: "Verdict",
    title: "AI Verdict",
    subtitle: "AI recommends. Human approval is required.",
  },
  {
    index: 8,
    key: "execute",
    label: "Execute",
    title: "Human Execute",
    subtitle: "The human owner executes the final result.",
  },
  {
    index: 9,
    key: "archive",
    label: "Archive",
    title: "Evidence Archive",
    subtitle: "Inspect every fingerprint, reveal, AI pick, and final winner.",
  },
];
