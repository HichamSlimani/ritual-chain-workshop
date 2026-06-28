import { ArrowRight, Coins } from "lucide-react";
import { truncateAddress } from "@/utils/format";

export function RewardOutputLine({ reward, winner, paid }: { reward?: string; winner?: string; paid?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-output/45 bg-output/8 p-4 shadow-gold">
      <Coins className="h-6 w-6 text-output" />
      <span className="text-[20px] font-bold text-output">{reward ?? "5 RITUAL"}</span>
      <ArrowRight className="h-5 w-5 text-comment" />
      <span className="font-mono text-[18px] text-bone">{truncateAddress(winner)}</span>
      <span className="rounded-md border border-output/50 px-3 py-2 text-[15px] text-output">
        {paid ? "Reward output confirmed" : "Payout preview"}
      </span>
    </div>
  );
}
