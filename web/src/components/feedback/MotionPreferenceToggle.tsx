import { Activity, PauseCircle } from "lucide-react";
import { Switch } from "@/components/ui/switch";

export function MotionPreferenceToggle({
  reducedMotion,
  onToggle,
}: {
  reducedMotion: boolean;
  onToggle: () => void;
}) {
  const Icon = reducedMotion ? PauseCircle : Activity;
  return (
    <label className="flex items-center gap-2 text-[14px] text-comment">
      <Icon className="h-4 w-4 text-syntax" />
      Motion
      <Switch checked={!reducedMotion} onCheckedChange={onToggle} aria-label="Toggle motion preference" />
    </label>
  );
}
