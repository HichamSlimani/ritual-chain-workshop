export type BountyPhase = "commit" | "reveal" | "judging" | "judged" | "finalized";
export type UserRole = "owner" | "participant" | "visitor";
export type SubmissionStatus = "redacted" | "restored" | "broken" | "missing";
export type StageStatus = "locked" | "active" | "ready" | "done" | "error";
export type NetworkStatus = "disconnected" | "connected" | "wrong-network";
export type OverlayType =
  | "bounty"
  | "reveal-kit"
  | "batch"
  | "verdict"
  | "help"
  | "confirm-create"
  | "confirm-commit"
  | "confirm-reveal"
  | "confirm-fund"
  | "confirm-judge"
  | "confirm-finalize";

export interface CommitmentData {
  answer: string;
  salt: `0x${string}`;
  fingerprint: `0x${string}`;
}

export interface RevealData {
  answer: string;
  salt: string;
  recomputedFingerprint: `0x${string}`;
  matched: boolean;
  revealedAt: number;
}

export interface Submission {
  id: string;
  participant: `0x${string}`;
  commitment: `0x${string}`;
  status: SubmissionStatus;
  answer?: string;
  salt?: string;
  eligible: boolean;
  aiScore?: number;
  aiReason?: string;
  aiPick?: boolean;
  winner?: boolean;
}

export interface Bounty {
  id: string;
  title: string;
  rubric: string;
  owner: `0x${string}`;
  reward: string;
  submissionDeadline: string;
  revealDeadline: string;
  phase: BountyPhase;
  aiFunded: boolean;
  aiFundBalance: number;
  requiredAIFund: number;
  finalized: boolean;
  winner?: `0x${string}`;
}

export interface AIVerdict {
  recommendedWinner: `0x${string}`;
  winnerIndex: number;
  summary: string;
  ranking: Array<{
    participant: `0x${string}`;
    score: number;
    reason: string;
  }>;
}

export interface TimelineEvent {
  id: string;
  label: string;
  createdAt: number;
}

export interface StageDefinition {
  index: number;
  key:
    | "access"
    | "define"
    | "phase"
    | "commit"
    | "reveal"
    | "fund"
    | "batch"
    | "verdict"
    | "execute"
    | "archive";
  label: string;
  title: string;
  subtitle: string;
}

export interface NullScriptState {
  activeStage: number;
  walletAddress?: `0x${string}`;
  networkStatus: NetworkStatus;
  role: UserRole;
  bounty?: Bounty;
  localCommitment?: CommitmentData;
  submissions: Submission[];
  verdict?: AIVerdict;
  overlay?: OverlayType;
  reducedMotion: boolean;
  intenseTheme: boolean;
  aiProcessing: boolean;
  humanOverride: boolean;
  revealMismatch: boolean;
  error?: string;
  timeline: TimelineEvent[];
}
