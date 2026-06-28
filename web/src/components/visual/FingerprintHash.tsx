import { Check, Copy } from "lucide-react";
import { useRef, useState } from "react";
import { pulseElement } from "@/animations/gsapEffects";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function FingerprintHash({
  hash,
  label = "Fingerprint",
  tone = "syntax",
}: {
  hash?: string;
  label?: string;
  tone?: "syntax" | "mint" | "danger" | "cyan";
}) {
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const toneClass = {
    syntax: "border-syntax/35 text-syntax",
    mint: "border-verify/40 text-verify",
    danger: "border-breakpoint/45 text-breakpoint",
    cyan: "border-compiler/40 text-compiler",
  }[tone];

  return (
    <div ref={ref} className={cn("rounded-lg border bg-white/[0.045] p-4", toneClass)}>
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-[15px] font-semibold uppercase text-comment">{label}</span>
        <Button
          size="sm"
          variant="ghost"
          className="min-h-9 px-3"
          onClick={() => {
            if (!hash) return;
            navigator.clipboard.writeText(hash);
            setCopied(true);
            pulseElement(ref.current);
            window.setTimeout(() => setCopied(false), 900);
          }}
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <code className="block break-all font-mono text-[16px] leading-7 text-bone">
        {hash ?? "0x awaiting fingerprint"}
      </code>
    </div>
  );
}
