import { keccak256, encodeAbiParameters, parseAbiParameters, type Hex } from "viem";

/**
 * Commitment fingerprint — MUST match the contract:
 *   keccak256(abi.encode(answer, salt, sender, briefId))
 * salt is bytes32, sender is address, briefId is uint256.
 */
export function computeCommitmentHash({
  answer,
  salt,
  sender,
  bountyId,
}: {
  answer: string;
  salt: Hex;
  sender: `0x${string}`;
  bountyId: bigint;
}): `0x${string}` {
  return keccak256(
    encodeAbiParameters(parseAbiParameters("string, bytes32, address, uint256"), [answer, salt, sender, bountyId]),
  );
}

/** Random 32-byte salt as 0x-hex (a valid bytes32 for the commitment). */
export function randomSalt(): Hex {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return ("0x" + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")) as Hex;
}
