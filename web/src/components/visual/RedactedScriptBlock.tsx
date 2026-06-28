import { motion } from "motion/react";
import { cn } from "@/lib/utils";

const defaultLines = [
  "function answer() {",
  "  prove(commitment.sender === msg.sender);",
  "  return hiddenSolution;",
  "}",
];

export function RedactedScriptBlock({
  revealed = false,
  answer,
  title = "hidden.script",
  danger = false,
}: {
  revealed?: boolean;
  answer?: string;
  title?: string;
  danger?: boolean;
}) {
  const lines = answer ? answer.split(/\s+/).reduce<string[]>((acc, word, index) => {
    const line = Math.floor(index / 7);
    acc[line] = acc[line] ? `${acc[line]} ${word}` : word;
    return acc;
  }, []) : defaultLines;

  return (
    <div className={cn("relative overflow-hidden rounded-lg border bg-slateCore/70 p-5", danger ? "border-breakpoint/45" : "border-redaction/55")}>
      <div className="mb-4 flex items-center justify-between">
        <span className="font-mono text-[15px] text-comment">{title}</span>
        <span className={cn("rounded-md border px-3 py-1 text-[14px] font-bold", revealed ? "border-verify/50 text-verify" : "border-redaction/60 text-syntax")}>
          {revealed ? "RESTORED" : "REDACTED"}
        </span>
      </div>
      <div className="space-y-3">
        {lines.map((line, index) => (
          <div key={`${line}-${index}`} className="grid grid-cols-[2.5rem_1fr] items-center gap-3">
            <span className="font-mono text-[15px] text-comment/70">{String(index + 1).padStart(2, "0")}</span>
            {revealed ? (
              <motion.code
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="font-mono text-[17px] leading-7 text-bone"
              >
                {line}
              </motion.code>
            ) : (
              <motion.span
                initial={{ scaleX: 0.4 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: index * 0.05, duration: 0.4 }}
                className="redacted-line h-7 origin-left rounded-sm"
                style={{ width: `${72 + ((index * 13) % 24)}%` }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
