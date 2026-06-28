import { AlertTriangle, CheckCircle2, WifiOff } from "lucide-react";
import type { NetworkStatus } from "@/types/domain";
import { cn } from "@/lib/utils";

export function RitualNetworkBadge({ status }: { status: NetworkStatus }) {
  const config = {
    disconnected: {
      label: "Wallet offline",
      icon: WifiOff,
      className: "border-comment/30 text-comment",
    },
    connected: {
      label: "Ritual connected",
      icon: CheckCircle2,
      className: "border-verify/50 text-verify",
    },
    "wrong-network": {
      label: "Ritual required",
      icon: AlertTriangle,
      className: "border-breakpoint/50 text-breakpoint",
    },
  }[status];

  const Icon = config.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-md border bg-white/[0.045] px-2.5 py-1.5 text-[14px] font-semibold",
        config.className,
      )}
      role="status"
      aria-label={`Network status: ${config.label}`}
    >
      <Icon className="h-4 w-4" />
      {config.label}
    </span>
  );
}
