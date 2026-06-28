import { useEffect } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppOverlays } from "@/components/overlays/AppOverlays";
import { CommandCapsule } from "@/components/shell/CommandCapsule";
import { FloatingIdentityStrip } from "@/components/shell/FloatingIdentityStrip";
import { FloatingStageMinimap } from "@/components/shell/FloatingStageMinimap";
import { FullscreenStageStack } from "@/components/shell/FullscreenStageStack";
import { useNullScriptStore } from "@/store/useNullScriptStore";
import { cn } from "@/lib/utils";

export function NullScriptApp() {
  const { intenseTheme, reducedMotion } = useNullScriptStore();

  useEffect(() => {
    document.documentElement.classList.toggle("motion-reduce", reducedMotion);
  }, [reducedMotion]);

  return (
    <TooltipProvider delayDuration={120}>
      <div
        className={cn(
          "relative min-h-screen overflow-hidden bg-void text-bone",
          intenseTheme && "before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_50%_20%,rgba(191,167,255,0.13),transparent_34rem)] before:content-['']",
        )}
      >
        <a
          href="#stage-stack"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-syntax focus:px-4 focus:py-3 focus:text-void"
        >
          Skip to stage stack
        </a>
        <div id="stage-stack" className="relative z-10">
          <FullscreenStageStack />
        </div>
        <FloatingIdentityStrip />
        <CommandCapsule />
        <FloatingStageMinimap />
        <AppOverlays />
      </div>
    </TooltipProvider>
  );
}
