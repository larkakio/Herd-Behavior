"use client";

import { useState } from "react";
import { base } from "wagmi/chains";
import {
  useAccount,
  useChainId,
  useSwitchChain,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";

import { checkInAbi } from "@/lib/check-in-abi";
import { checkInContractAddress } from "@/lib/env";

export function CheckInButton() {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChainAsync } = useSwitchChain();
  const { writeContractAsync, data: hash, isPending, error } =
    useWriteContract();
  const { isLoading: confirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });
  const [localError, setLocalError] = useState<string | null>(null);

  async function handleCheckIn() {
    setLocalError(null);
    if (!checkInContractAddress) {
      setLocalError("Contract address not configured.");
      return;
    }
    try {
      if (chainId !== base.id) {
        await switchChainAsync({ chainId: base.id });
      }
      await writeContractAsync({
        address: checkInContractAddress,
        abi: checkInAbi,
        functionName: "checkIn",
      });
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : "Transaction failed");
    }
  }

  const busy = isPending || confirming;
  const disabled = !isConnected || !checkInContractAddress || busy;

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        disabled={disabled}
        onClick={handleCheckIn}
        className="rounded-xl border-2 border-neon-amber bg-neon-amber/10 px-4 py-3 text-sm font-semibold text-neon-amber hover:bg-neon-amber/20 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {!isConnected
          ? "Connect wallet to sync"
          : !checkInContractAddress
            ? "Daily sync unavailable"
            : isPending || confirming
              ? "Confirming…"
              : isSuccess
                ? "Synced today"
                : "Daily on-chain sync (Base)"}
      </button>
      {(error || localError) && (
        <p className="text-xs text-neon-magenta">
          {localError ?? error?.message}
        </p>
      )}
    </div>
  );
}
