import { Braces, Copy } from "lucide-react";
import { RitualNetworkBadge } from "@/components/feedback/RitualNetworkBadge";
import { RoleBadge } from "@/components/feedback/RoleBadge";
import { Button } from "@/components/ui/button";
import { useNullScriptStore } from "@/store/useNullScriptStore";
import { truncateAddress } from "@/utils/format";

export function FloatingIdentityStrip() {
  const { bounty, networkStatus, role, walletAddress } = useNullScriptStore();

  return (
    <aside className="fixed left-4 top-4 z-40 max-w-[calc(100vw-2rem)] rounded-lg border border-white/12 bg-void/72 p-2 shadow-stage backdrop-blur-md md:left-5 md:top-5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-2 rounded-md border border-syntax/40 bg-syntax/10 px-2.5 py-1.5 text-[14px] font-bold text-bone">
          <Braces className="h-4 w-4 text-syntax" />
          NullScript Judge
        </span>
        <RitualNetworkBadge status={networkStatus} />
        <RoleBadge role={role} />
        <span className="rounded-md border border-white/10 bg-white/[0.045] px-2.5 py-1.5 font-mono text-[14px] text-comment">
          {truncateAddress(walletAddress)}
        </span>
        <Button
          size="sm"
          variant="ghost"
          className="min-h-8 px-2.5 text-[14px]"
          onClick={() => bounty?.id && navigator.clipboard.writeText(bounty.id)}
        >
          <Copy className="h-4 w-4" />
          {bounty?.id ?? "No bounty"}
        </Button>
      </div>
    </aside>
  );
}
