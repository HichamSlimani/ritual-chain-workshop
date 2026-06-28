import type { Address } from "viem";
import registryAbi from "@/abi/NullScriptRegistry";

/** On-chain config. VITE_* env vars override; defaults point at the live
    NullScriptRegistry deployment on Ritual. */

export const registryContractAbi = registryAbi;

const rawAddress = (import.meta.env.VITE_CONTRACT_ADDRESS as string | undefined)?.trim();

export const contractAddress: Address =
  rawAddress && /^0x[0-9a-fA-F]{40}$/.test(rawAddress)
    ? (rawAddress as Address)
    : "0x23447Cc9ee5D96B7584e1BcCb567E74034DE20fe";

export const executorAddress: Address =
  ((import.meta.env.VITE_RITUAL_EXECUTOR_ADDRESS as string | undefined)?.trim() as Address | undefined) ??
  "0xB42e435c4252A5a2E7440e37B609F00c61a0c91B";

export const ritualChainId = Number((import.meta.env.VITE_RITUAL_CHAIN_ID as string | undefined) ?? "1979");

export const ritualRpcUrl =
  (import.meta.env.VITE_RITUAL_RPC_URL as string | undefined) ?? "https://rpc.ritualfoundation.org";
