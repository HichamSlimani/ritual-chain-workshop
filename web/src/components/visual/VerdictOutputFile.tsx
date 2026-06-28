import type { AIVerdict } from "@/types/domain";
import { truncateAddress } from "@/utils/format";

export function VerdictOutputFile({ verdict }: { verdict?: AIVerdict }) {
  return (
    <div className="rounded-lg border border-compiler/35 bg-slateCore/75 p-5 shadow-compiler">
      <p className="font-mono text-[15px] text-compiler">ai_verdict.output</p>
      <div className="mt-4 rounded-md border border-compiler/25 bg-compiler/8 p-4">
        <p className="text-[16px] text-comment">AI Pick</p>
        <p className="mt-1 font-mono text-[22px] text-compiler">
          {truncateAddress(verdict?.recommendedWinner)}
        </p>
      </div>
      <p className="mt-4 text-[18px] leading-8 text-bone">
        {verdict?.summary ?? "AI verdict generated after batch compile."}
      </p>
      <div className="mt-5 space-y-3">
        {(verdict?.ranking ?? []).map((row, index) => (
          <div key={row.participant} className="grid gap-3 rounded-md border border-white/10 bg-white/[0.04] p-4 md:grid-cols-[4rem_1fr_5rem]">
            <span className="font-mono text-[16px] text-comment">#{index + 1}</span>
            <span className="text-[17px] text-bone">{row.reason}</span>
            <span className="font-mono text-[18px] text-compiler">{row.score}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
