"use client";

import { useState } from "react";
import { useAccount, useDisconnect } from "wagmi";

import { WalletSheet } from "@/components/wallet-sheet";

export function ConnectBar() {
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const [open, setOpen] = useState(false);

  const short = address
    ? `${address.slice(0, 6)}…${address.slice(-4)}`
    : "";

  return (
    <>
      <div className="flex items-center gap-2">
        {isConnected ? (
          <>
            <span className="hidden font-mono text-xs text-text-dim sm:inline">
              {short}
            </span>
            <button
              type="button"
              onClick={() => disconnect()}
              className="rounded-lg border border-text-dim/50 px-3 py-2 text-sm text-text-dim hover:bg-white/5"
            >
              Disconnect
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-lg border-2 border-neon-cyan bg-neon-cyan/10 px-4 py-2 text-sm font-semibold text-neon-cyan hover:bg-neon-cyan/20"
          >
            Connect wallet
          </button>
        )}
      </div>
      <WalletSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}
