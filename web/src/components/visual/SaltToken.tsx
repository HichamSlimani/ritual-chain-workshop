import { Eye, EyeOff, RefreshCw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function SaltToken({ salt, onGenerate }: { salt?: string; onGenerate: () => void }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="rounded-lg border border-redaction/45 bg-redaction/12 p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[16px] font-semibold text-bone">Salt token</span>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setVisible((value) => !value)}>
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {visible ? "Hide" : "Show"}
          </Button>
          <Button variant="secondary" size="sm" onClick={onGenerate}>
            <RefreshCw className="h-4 w-4" />
            Generate
          </Button>
        </div>
      </div>
      <code className="block break-all font-mono text-[16px] text-syntax">
        {salt ? (visible ? salt : "••••••••••••••••••••••••••••••••") : "Generate salt before commit"}
      </code>
    </div>
  );
}
