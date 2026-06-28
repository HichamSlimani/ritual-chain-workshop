import { HelpCircle, RefreshCw, SlidersHorizontal, WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MotionPreferenceToggle } from "@/components/feedback/MotionPreferenceToggle";
import { Switch } from "@/components/ui/switch";
import { useNullScriptStore } from "@/store/useNullScriptStore";

export function CommandCapsule() {
  const {
    connectWallet,
    intenseTheme,
    networkStatus,
    reducedMotion,
    reset,
    setOverlay,
    toggleIntensity,
    toggleMotion,
  } = useNullScriptStore();

  return (
    <div className="fixed right-4 top-4 z-40 rounded-full border border-white/12 bg-void/72 p-1.5 shadow-stage backdrop-blur-md transition-all hover:rounded-lg md:right-5 md:top-5">
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        <Button
          size="sm"
          variant={networkStatus === "connected" ? "mint" : "primary"}
          onClick={() => connectWallet()}
          aria-label="Connect wallet"
        >
          <WalletCards className="h-4 w-4" />
          {networkStatus === "connected" ? "Wallet" : "Connect"}
        </Button>
        <label className="hidden items-center gap-2 rounded-md border border-white/10 bg-white/[0.045] px-2.5 py-1.5 text-[14px] text-comment lg:flex">
          <SlidersHorizontal className="h-4 w-4 text-syntax" />
          Intensity
          <Switch checked={intenseTheme} onCheckedChange={toggleIntensity} aria-label="Toggle theme intensity" />
        </label>
        <div className="hidden rounded-md border border-white/10 bg-white/[0.045] px-2.5 py-1.5 md:block">
          <MotionPreferenceToggle reducedMotion={reducedMotion} onToggle={toggleMotion} />
        </div>
        <Button size="icon" variant="secondary" onClick={() => setOverlay("help")} aria-label="Open help">
          <HelpCircle className="h-5 w-5" />
        </Button>
        <Button size="icon" variant="secondary" onClick={reset} aria-label="Reset state">
          <RefreshCw className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
