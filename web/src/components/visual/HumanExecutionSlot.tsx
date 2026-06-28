import { KeyRound } from "lucide-react";
import { useRef } from "react";
import { rotateKey } from "@/animations/gsapEffects";
import { Button } from "@/components/ui/button";
import { truncateAddress } from "@/utils/format";

export function HumanExecutionSlot({
  recommended,
  selected,
  onExecute,
}: {
  recommended?: string;
  selected?: string;
  onExecute: () => void;
}) {
  const keyRef = useRef<SVGSVGElement>(null);

  return (
    <div className="rounded-lg border border-human/35 bg-human/8 p-5 shadow-amber">
      <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <p className="text-[16px] text-comment">AI recommended winner</p>
          <p className="mt-1 font-mono text-[24px] text-bone">{truncateAddress(recommended)}</p>
          <p className="mt-4 text-[18px] text-bone">AI recommends. Human decides.</p>
          <p className="mt-2 text-[16px] text-comment">Selected execution slot: {truncateAddress(selected)}</p>
        </div>
        <div className="flex flex-col items-center gap-4">
          <KeyRound ref={keyRef} className="h-20 w-20 text-human" />
          <Button
            variant="amber"
            size="lg"
            onClick={() => {
              rotateKey(keyRef.current);
              window.setTimeout(onExecute, 400);
            }}
          >
            Hold / Finalize
          </Button>
        </div>
      </div>
    </div>
  );
}
