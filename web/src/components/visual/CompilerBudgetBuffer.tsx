import { Gauge } from "lucide-react";

export function CompilerBudgetBuffer({ funded, balance, required }: { funded: boolean; balance: number; required: number }) {
  const percent = Math.min(100, (balance / required) * 100);
  return (
    <div className="rounded-lg border border-compiler/30 bg-compiler/8 p-5 shadow-compiler">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-[16px] text-comment">AI fund balance</p>
          <h3 className="text-[34px] font-bold text-bone">{balance.toFixed(1)} RITUAL</h3>
        </div>
        <Gauge className="h-10 w-10 text-compiler" />
      </div>
      <div className="h-12 overflow-hidden rounded-md border border-white/10 bg-void">
        <div
          className="h-full bg-gradient-to-r from-compiler/20 via-compiler to-syntax transition-all duration-700"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-4 text-[18px] text-bone">
        {funded ? "AI buffer ready." : `Estimated required amount: ${required.toFixed(1)} RITUAL.`}
      </p>
    </div>
  );
}
