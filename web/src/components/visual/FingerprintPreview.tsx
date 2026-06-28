import { FingerprintHash } from "@/components/visual/FingerprintHash";

export function FingerprintPreview({ fingerprint }: { fingerprint?: string }) {
  return (
    <div className="space-y-3">
      <p className="font-mono text-[15px] text-comment">
        keccak256(answer, salt, msg.sender, bountyId)
      </p>
      <FingerprintHash hash={fingerprint} label="Commitment fingerprint preview" />
    </div>
  );
}
