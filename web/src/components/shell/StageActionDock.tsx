import { ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function StageActionDock({
  primary,
  secondary,
  note,
  checks,
  onPrimary,
  onSecondary,
  onNext,
  onBack,
  primaryVariant = "primary",
}: {
  primary: string;
  secondary?: string;
  note: string;
  checks: string[];
  onPrimary: () => void | Promise<void>;
  onSecondary?: () => void;
  onNext: () => void;
  onBack: () => void;
  primaryVariant?: "primary" | "mint" | "amber" | "gold" | "danger";
}) {
  return (
    <div className="mx-auto mt-3 w-full max-w-xl rounded-lg border border-white/12 bg-void/62 p-2.5 shadow-stage backdrop-blur-sm">
      <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[14px] font-semibold text-bone">
            <ShieldCheck className="h-4 w-4 text-verify" />
            {note}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {checks.map((check) => (
              <span
                key={check}
                className="rounded-md border border-white/10 bg-white/[0.045] px-2.5 py-1 text-[13px] text-comment"
              >
                {check}
              </span>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="icon" onClick={onBack} aria-label="Previous stage">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          {secondary && (
            <Button variant="secondary" onClick={onSecondary}>
              {secondary}
            </Button>
          )}
          <Button className={cn("min-w-32")} size="sm" variant={primaryVariant} onClick={onPrimary}>
            {primary}
          </Button>
          <Button variant="secondary" size="icon" onClick={onNext} aria-label="Next stage">
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
