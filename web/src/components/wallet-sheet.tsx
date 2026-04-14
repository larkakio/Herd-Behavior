"use client";

import { useState } from "react";
import { base } from "wagmi/chains";
import { useConnect, useConnectors } from "wagmi";

export function WalletSheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const connectors = useConnectors();
  const { connectAsync, isPending, error } = useConnect();
  const [busyId, setBusyId] = useState<string | null>(null);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button
        type="button"
        className="absolute inset-0 bg-black/70"
        aria-label="Close"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-md rounded-t-2xl border border-neon-cyan/40 bg-bg-panel p-4 shadow-[0_0_40px_rgba(0,240,255,0.15)] sm:rounded-2xl">
        <p className="mb-3 font-[family-name:var(--font-orbitron)] text-lg text-neon-cyan">
          Connect wallet
        </p>
        <ul className="flex max-h-[50dvh] flex-col gap-2 overflow-y-auto">
          {connectors.map((c) => (
            <li key={c.uid}>
              <button
                type="button"
                disabled={isPending}
                onClick={async () => {
                  setBusyId(c.uid);
                  try {
                    await connectAsync({ connector: c, chainId: base.id });
                    onClose();
                  } catch {
                    /* user rejected */
                  } finally {
                    setBusyId(null);
                  }
                }}
                className="flex w-full items-center justify-between rounded-xl border border-neon-magenta/35 bg-bg-deep px-4 py-3 text-left text-sm hover:border-neon-cyan/50 hover:bg-neon-cyan/5 disabled:opacity-50"
              >
                <span>{c.name}</span>
                {busyId === c.uid && isPending ? (
                  <span className="text-text-dim">…</span>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
        {error ? (
          <p className="mt-2 text-xs text-neon-magenta">{error.message}</p>
        ) : null}
        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-lg border border-text-dim/40 py-2 text-sm text-text-dim hover:bg-white/5"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
