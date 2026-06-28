import { create } from "zustand";
import type { NullScriptState, OverlayType, UserRole } from "@/types/domain";
import { web3BountyService } from "@/services/web3BountyService";
import { computeCommitmentHash, randomSalt } from "@/utils/hash";

interface NullScriptActions {
  setActiveStage: (stage: number) => void;
  nextStage: () => void;
  prevStage: () => void;
  setOverlay: (overlay?: OverlayType) => void;
  setRole: (role: UserRole) => void;
  toggleMotion: () => void;
  toggleIntensity: () => void;
  connectWallet: (role?: UserRole) => Promise<void>;
  loadBrief: (id: string) => Promise<void>;
  createBounty: (input: {
    title: string;
    rubric: string;
    reward: number;
    submissionDeadline: number;
    revealDeadline: number;
  }) => Promise<void>;
  generateLocalCommitment: (answer: string) => void;
  submitCommitment: () => Promise<void>;
  revealAnswer: () => Promise<void>;
  fundAI: () => Promise<void>;
  judgeAll: () => Promise<void>;
  finalizeWinner: (winner?: `0x${string}`, winnerIndex?: number) => Promise<void>;
  refresh: () => Promise<void>;
  reset: () => void;
}

const initialState: NullScriptState = {
  activeStage: 0,
  networkStatus: "disconnected",
  role: "owner",
  submissions: [],
  reducedMotion: false,
  intenseTheme: true,
  aiProcessing: false,
  humanOverride: false,
  revealMismatch: false,
  error: undefined,
  timeline: [],
};

function event(label: string) {
  return { id: crypto.randomUUID(), label, createdAt: Date.now() };
}

const RITUAL_CHAIN_ID = 1979;

export const useNullScriptStore = create<NullScriptState & NullScriptActions>((set, get) => ({
  ...initialState,

  setActiveStage: (activeStage) => set({ activeStage }),
  nextStage: () => set((state) => ({ activeStage: Math.min(9, state.activeStage + 1) })),
  prevStage: () => set((state) => ({ activeStage: Math.max(0, state.activeStage - 1) })),
  setOverlay: (overlay) => set({ overlay }),
  setRole: (role) => set({ role }),
  toggleMotion: () => set((state) => ({ reducedMotion: !state.reducedMotion })),
  toggleIntensity: () => set((state) => ({ intenseTheme: !state.intenseTheme })),

  connectWallet: async (role = get().role) => {
    try {
      const { address, chainId } = await web3BountyService.connectWallet();
      set((state) => ({
        role,
        walletAddress: address,
        networkStatus: chainId === RITUAL_CHAIN_ID ? "connected" : "wrong-network",
        error: undefined,
        timeline: [event("Access granted on Ritual"), ...state.timeline],
      }));
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },

  loadBrief: async (id) => {
    try {
      const bigId = BigInt(id);
      const bounty = await web3BountyService.getBounty(bigId);
      if (!bounty) {
        set({ error: `Brief #${id} not found.` });
        return;
      }
      const submissions = await web3BountyService.getSubmissions(bigId);
      set((state) => ({
        bounty,
        submissions,
        error: undefined,
        activeStage: Math.max(state.activeStage, 2),
        timeline: [event(`Brief #${id} loaded`), ...state.timeline],
      }));
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },

  createBounty: async (input) => {
    try {
      const bounty = await web3BountyService.createBounty(input);
      set((state) => ({
        bounty,
        submissions: [],
        activeStage: Math.max(state.activeStage, 2),
        error: undefined,
        timeline: [event("SPEC LOCKED"), ...state.timeline],
      }));
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },

  generateLocalCommitment: (answer) =>
    set((state) => {
      if (!state.bounty) return { error: "Create or load a brief first." } as Partial<NullScriptState>;
      const salt = randomSalt();
      const fingerprint = computeCommitmentHash({
        answer,
        salt,
        sender: state.walletAddress ?? "0x0000000000000000000000000000000000000000",
        bountyId: BigInt(state.bounty.id),
      });
      return {
        localCommitment: { answer, salt, fingerprint },
        error: undefined,
        timeline: [event("Local fingerprint generated"), ...state.timeline],
      };
    }),

  submitCommitment: async () => {
    const { localCommitment, bounty } = get();
    if (!localCommitment || !bounty) return;
    try {
      await web3BountyService.submitCommitment(BigInt(bounty.id), localCommitment.fingerprint);
      await get().refresh();
      set((state) => ({ error: undefined, timeline: [event("Fingerprint submitted"), ...state.timeline] }));
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },

  revealAnswer: async () => {
    const { localCommitment, bounty } = get();
    if (!localCommitment || !bounty) return;
    try {
      await web3BountyService.revealAnswer(BigInt(bounty.id), localCommitment.answer, localCommitment.salt);
      await get().refresh();
      set((state) => ({ revealMismatch: false, error: undefined, timeline: [event("Reveal restored"), ...state.timeline] }));
    } catch (e) {
      const msg = (e as Error).message;
      const mismatch = /FingerprintMismatch|mismatch/i.test(msg);
      set((state) => ({
        revealMismatch: mismatch,
        error: msg,
        timeline: [event(mismatch ? "Fingerprint mismatch" : "Reveal failed"), ...state.timeline],
      }));
    }
  },

  fundAI: async () => {
    // Funding the AI is a RitualWallet escrow concern (deposit ~0.4 RITUAL).
    // It is handled by the wallet panel; here we just refresh on-chain state.
    await get().refresh();
    set((state) => ({ timeline: [event("AI buffer checked"), ...state.timeline] }));
  },

  judgeAll: async () => {
    const { bounty } = get();
    if (!bounty) return;
    set((state) => ({ aiProcessing: true, timeline: [event("Batch compile started"), ...state.timeline] }));
    try {
      const verdict = await web3BountyService.judgeAll(BigInt(bounty.id));
      await get().refresh();
      set((state) => ({
        aiProcessing: false,
        verdict,
        submissions: state.submissions.map((s) => ({ ...s, aiPick: s.participant === verdict.recommendedWinner })),
        error: undefined,
        timeline: [event("AI verdict generated"), ...state.timeline],
      }));
    } catch (e) {
      set({ aiProcessing: false, error: (e as Error).message });
    }
  },

  finalizeWinner: async (winner, winnerIndex) => {
    const { bounty, verdict, submissions } = get();
    if (!bounty) return;
    const idx =
      winnerIndex ??
      (winner ? submissions.findIndex((s) => s.participant === winner) : verdict?.winnerIndex ?? 0);
    if (idx < 0) {
      set({ error: "Select a valid winner." });
      return;
    }
    try {
      const updated = await web3BountyService.finalizeWinner(BigInt(bounty.id), idx);
      await get().refresh();
      const chosen = winner ?? verdict?.recommendedWinner;
      set((state) => ({
        bounty: updated,
        humanOverride: !!chosen && chosen !== verdict?.recommendedWinner,
        error: undefined,
        timeline: [event("Finalized - reward paid"), ...state.timeline],
      }));
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },

  refresh: async () => {
    const { bounty } = get();
    if (!bounty) return;
    try {
      const id = BigInt(bounty.id);
      const [b, subs] = await Promise.all([
        web3BountyService.getBounty(id),
        web3BountyService.getSubmissions(id),
      ]);
      set({ bounty: b ?? bounty, submissions: subs });
    } catch {
      /* keep current state on transient read errors */
    }
  },

  reset: () => set({ ...initialState, timeline: [event("State reset")] }),
}));
