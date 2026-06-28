import { Crown, Eye, UserRound } from "lucide-react";
import type { UserRole } from "@/types/domain";
import { cn } from "@/lib/utils";

export function RoleBadge({ role }: { role: UserRole }) {
  const config = {
    owner: { label: "Owner", icon: Crown, className: "border-human/50 text-human" },
    participant: { label: "Participant", icon: UserRound, className: "border-syntax/50 text-syntax" },
    visitor: { label: "Visitor", icon: Eye, className: "border-comment/35 text-comment" },
  }[role];
  const Icon = config.icon;

  return (
    <span className={cn("inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-[14px]", config.className)}>
      <Icon className="h-4 w-4" />
      {config.label}
    </span>
  );
}
