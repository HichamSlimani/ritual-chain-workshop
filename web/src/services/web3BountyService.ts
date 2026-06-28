import type { Address, Hex } from "viem";
import { parseEther } from "viem";
import type { AIVerdict, Bounty, Submission, SubmissionStatus } from "@/types/domain";
import {
  publicClient,
  getWalletClient,
  requestAccounts,
  getChainId,
  ensureRitualNetwork,
  ritualChain,
} from "@/lib/viemClient";
import { registryContractAbi, contractAddress, executorAddress } from "@/config/contract";
import { buildJudgeAllLlmInput, type JudgeSubmission } from "@/lib/ritualLlm";
import { decodeVerdict } from "@/lib/aiVerdict";

export { ritualChain };

/* ============================================================================
   Ritual L1 service — talks to the deployed NullScriptRegistry.

   Ritual specifics honored:
     • block.timestamp is in MILLISECONDS — deadlines sent/read in ms.
     • judgeAll triggers an async LLM replay (~1.09M gas); PIN gas: 6_000_000n.
     • Commitment = keccak256(abi.encode(answer, salt, sender, briefId)).
   ========================================================================== */

export interface CreateBriefInput {
  title: string;
  rubric: string;
  reward: number;
  submissionDeadline: number; // ms epoch
  revealDeadline: number; // ms epoch
}

type BountyTuple = readonly [
  Address, string, string, bigint, bigint, bigint,
  boolean, boolean, bigint, bigint, bigint, Hex,
];

async function activeAccount(): Promise<Address> {
  const [addr] = await requestAccounts();
  if (!addr) throw new Error("No account connected.");
  return addr;
}

async function readBrief(id: bigint): Promise<BountyTuple> {
  return publicClient.readContract({
    address: contractAddress,
    abi: registryContractAbi,
    functionName: "getBounty",
    args: [id],
  }) as Promise<BountyTuple>;
}

function toBounty(id: bigint, raw: BountyTuple): Bounty {
  const [owner, title, rubric, reward, submitCutoff, restoreCutoff, judged, finalized, , , winnerIdx] = raw;
  const now = Date.now();
  let phase: Bounty["phase"];
  if (finalized) phase = "finalized";
  else if (judged) phase = "judged";
  else if (now < Number(submitCutoff)) phase = "commit";
  else if (now < Number(restoreCutoff)) phase = "reveal";
  else phase = "judging";

  return {
    id: id.toString(),
    title,
    rubric,
    owner,
    reward: `${Number(reward) / 1e18} RITUAL`,
    submissionDeadline: new Date(Number(submitCutoff)).toLocaleString(),
    revealDeadline: new Date(Number(restoreCutoff)).toLocaleString(),
    phase,
    aiFunded: judged,
    aiFundBalance: 0,
    requiredAIFund: 0.4,
    finalized,
    winner: Number(winnerIdx) === Number(2n ** 256n - 1n) ? undefined : undefined,
  };
}

function statusFor(restored: boolean, finalized: boolean, isWinner: boolean): SubmissionStatus {
  if (isWinner) return "restored";
  if (restored) return "restored";
  return finalized ? "missing" : "redacted";
}

export const web3BountyService = {
  async connectWallet(): Promise<{ address: Address; chainId: number }> {
    await ensureRitualNetwork();
    const address = await activeAccount();
    const chainId = await getChainId();
    return { address, chainId };
  },

  async createBounty(input: CreateBriefInput): Promise<Bounty> {
    const account = await activeAccount();
    const wallet = getWalletClient();
    const hash = await wallet.writeContract({
      account,
      chain: ritualChain,
      address: contractAddress,
      abi: registryContractAbi,
      functionName: "createBounty",
      args: [input.title, input.rubric, BigInt(Math.floor(input.submissionDeadline)), BigInt(Math.floor(input.revealDeadline))],
      value: parseEther(String(input.reward)),
    });
    await publicClient.waitForTransactionReceipt({ hash });
    const next = (await publicClient.readContract({
      address: contractAddress,
      abi: registryContractAbi,
      functionName: "nextBriefId",
    })) as bigint;
    const id = next - 1n;
    return toBounty(id, await readBrief(id));
  },

  async getBounty(id: bigint): Promise<Bounty | null> {
    try {
      return toBounty(id, await readBrief(id));
    } catch {
      return null;
    }
  },

  async getSubmissions(id: bigint): Promise<Submission[]> {
    const raw = await readBrief(id);
    const count = Number(raw[8]);
    const finalized = raw[7];
    const winnerIndex = Number(raw[10]);
    const subs: Submission[] = [];
    for (let i = 0; i < count; i++) {
      const [author, fingerprint, restored, answer] = (await publicClient.readContract({
        address: contractAddress,
        abi: registryContractAbi,
        functionName: "getSubmission",
        args: [id, BigInt(i)],
      })) as readonly [Address, Hex, boolean, string];
      const isWinner = finalized && winnerIndex === i;
      subs.push({
        id: `SUB-${i}`,
        participant: author,
        commitment: fingerprint,
        status: statusFor(restored, finalized, isWinner),
        answer: restored ? answer : undefined,
        eligible: restored,
        winner: isWinner,
      });
    }
    return subs;
  },

  async submitCommitment(id: bigint, fingerprint: Hex): Promise<void> {
    const account = await activeAccount();
    const wallet = getWalletClient();
    const hash = await wallet.writeContract({
      account,
      chain: ritualChain,
      address: contractAddress,
      abi: registryContractAbi,
      functionName: "submitCommitment",
      args: [id, fingerprint],
    });
    await publicClient.waitForTransactionReceipt({ hash });
  },

  async revealAnswer(id: bigint, answer: string, salt: Hex): Promise<void> {
    const account = await activeAccount();
    const wallet = getWalletClient();
    const hash = await wallet.writeContract({
      account,
      chain: ritualChain,
      address: contractAddress,
      abi: registryContractAbi,
      functionName: "revealAnswer",
      args: [id, answer, salt],
    });
    await publicClient.waitForTransactionReceipt({ hash });
  },

  async judgeAll(id: bigint): Promise<AIVerdict> {
    const account = await activeAccount();
    const wallet = getWalletClient();
    const raw = await readBrief(id);
    const [, title, rubric] = raw;
    const count = Number(raw[8]);

    const submissions: JudgeSubmission[] = [];
    for (let i = 0; i < count; i++) {
      const [submitter, , restored, answer] = (await publicClient.readContract({
        address: contractAddress,
        abi: registryContractAbi,
        functionName: "getSubmission",
        args: [id, BigInt(i)],
      })) as readonly [Address, Hex, boolean, string];
      if (restored) submissions.push({ index: i, submitter, answer });
    }

    const llmInput = buildJudgeAllLlmInput({ executorAddress, title, rubric, submissions });

    const hash = await wallet.writeContract({
      account,
      chain: ritualChain,
      address: contractAddress,
      abi: registryContractAbi,
      functionName: "judgeAll",
      args: [id, llmInput],
      gas: 6_000_000n, // pin: async LLM replay needs ~1.09M; auto-estimate dies
    });
    await publicClient.waitForTransactionReceipt({ hash });

    const after = await readBrief(id);
    const decoded = decodeVerdict(after[11]);
    const fallback = submissions[0];
    const fallbackAddr = (fallback?.submitter ?? "0x0000000000000000000000000000000000000000") as Address;

    if (!decoded) {
      return {
        recommendedWinner: fallbackAddr,
        winnerIndex: fallback?.index ?? 0,
        summary: "The batch compiled, but no structured verdict was returned. Review the restored scripts and execute a winner.",
        ranking: submissions.map((s) => ({ participant: s.submitter as Address, score: 0, reason: "" })),
      };
    }
    const winnerSub = submissions.find((s) => s.index === decoded.winnerIndex) ?? fallback;
    return {
      recommendedWinner: (winnerSub?.submitter ?? fallbackAddr) as Address,
      winnerIndex: decoded.winnerIndex ?? fallback?.index ?? 0,
      summary: decoded.summary || "The AI reviewed every restored script together in one batch.",
      ranking:
        decoded.ranking.length > 0
          ? decoded.ranking.map((r) => {
              const sub = submissions.find((s) => s.index === r.index);
              return { participant: (sub?.submitter ?? fallbackAddr) as Address, score: r.score, reason: r.reason };
            })
          : submissions.map((s) => ({
              participant: s.submitter as Address,
              score: s.index === decoded.winnerIndex ? 100 : 0,
              reason: s.index === decoded.winnerIndex ? "Recommended by the Ritual AI." : "",
            })),
    };
  },

  async finalizeWinner(id: bigint, winnerIndex: number): Promise<Bounty> {
    const account = await activeAccount();
    const wallet = getWalletClient();
    const hash = await wallet.writeContract({
      account,
      chain: ritualChain,
      address: contractAddress,
      abi: registryContractAbi,
      functionName: "finalizeWinner",
      args: [id, BigInt(winnerIndex)],
    });
    await publicClient.waitForTransactionReceipt({ hash });
    return toBounty(id, await readBrief(id));
  },
};
