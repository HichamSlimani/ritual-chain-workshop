import * as DialogPrimitive from "@radix-ui/react-dialog";
import type React from "react";
import { X } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({
  className,
  children,
  title,
}: {
  className?: string;
  children: React.ReactNode;
  title: string;
}) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-void/80 backdrop-blur-md" />
      <DialogPrimitive.Content asChild aria-label={title}>
        <motion.div
          initial={{ opacity: 0, scale: 0.92, filter: "blur(14px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, scale: 0.92, filter: "blur(14px)" }}
          transition={{ duration: 0.24, ease: "easeOut" }}
          className={cn(
            "fixed left-1/2 top-1/2 z-50 max-h-[86vh] w-[min(92vw,760px)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-lg border border-white/15 bg-slateCore/95 p-6 shadow-stage",
            className,
          )}
        >
          <DialogPrimitive.Close className="absolute right-4 top-4 rounded-md border border-white/10 p-2 text-comment transition hover:text-bone">
            <X className="h-5 w-5" />
          </DialogPrimitive.Close>
          {children}
        </motion.div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;
