import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-md border px-4 py-2.5 text-[15px] font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-syntax/60 disabled:pointer-events-none disabled:opacity-45",
  {
    variants: {
      variant: {
        primary:
          "border-syntax/70 bg-syntax/10 text-bone shadow-stage hover:bg-syntax/16 hover:border-syntax",
        secondary:
          "border-white/15 bg-white/[0.055] text-bone hover:border-white/25 hover:bg-white/[0.09]",
        mint: "border-verify/60 bg-verify/10 text-verify shadow-mint hover:bg-verify/16",
        amber: "border-human/60 bg-human/10 text-human shadow-amber hover:bg-human/16",
        gold: "border-output/70 bg-output/10 text-output shadow-gold hover:bg-output/16",
        danger:
          "border-breakpoint/65 bg-breakpoint/10 text-breakpoint hover:bg-breakpoint/16",
        ghost:
          "border-transparent bg-transparent text-comment hover:border-white/15 hover:text-bone",
      },
      size: {
        default: "min-h-10 px-4 py-2.5",
        sm: "min-h-9 px-3.5 py-2 text-[14px]",
        lg: "min-h-12 px-6 py-3 text-[16px]",
        icon: "h-10 w-10 px-0 py-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";
