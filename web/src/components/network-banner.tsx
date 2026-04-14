"use client";

import { base } from "wagmi/chains";
import { useAccount, useChainId, useSwitchChain } from "wagmi";

export function NetworkBanner() {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChainAsync, isPending } = useSwitchChain();

  if (!isConnected || chainId === base.id) return null;

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-neon-amber/60 bg-neon-amber/10 px-3 py-2 text-sm text-neon-amber">
      <span>Wrong network — switch to Base for on-chain sync.</span>
      <button
        type="button"
        disabled={isPending}
        onClick={() => switchChainAsync({ chainId: base.id })}
        className="shrink-0 rounded-md border border-neon-amber px-3 py-1 font-medium hover:bg-neon-amber/20 disabled:opacity-50"
      >
        {isPending ? "…" : "Switch to Base"}
      </button>
    </div>
  );
}
