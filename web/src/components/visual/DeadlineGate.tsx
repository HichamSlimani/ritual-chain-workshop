import { cn } from "@/lib/utils";

export function DeadlineGate({ label, progress, active }: { label: string; progress: number; active?: boolean }) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.035] p-2">
      <div className="mb-1.5 flex items-center justify-between text-[13px] text-comment">
        <span>{label}</span>
        <span className="font-mono">{Math.round(progress)}%</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-redaction/40">
        <div
          className={cn("h-full origin-left rounded-full transition-all duration-500", active ? "bg-syntax animate-slow-close" : "bg-verify/70")}
          style={{ width: `${progress}%` }}
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemax={100}
        />
      </div>
    </div>
  );
}
