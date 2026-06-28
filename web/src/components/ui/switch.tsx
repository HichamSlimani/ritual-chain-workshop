import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cn } from "@/lib/utils";

export function Switch({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        "relative h-7 w-12 rounded-full border border-white/15 bg-white/10 transition data-[state=checked]:border-syntax/60 data-[state=checked]:bg-syntax/25",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="block h-5 w-5 translate-x-1 rounded-full bg-bone transition data-[state=checked]:translate-x-6" />
    </SwitchPrimitive.Root>
  );
}
