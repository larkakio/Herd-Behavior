"use client";

import { useSyncExternalStore, useState } from "react";

import { CheckInButton } from "@/components/check-in-button";
import { ConnectBar } from "@/components/connect-bar";
import { HerdGame } from "@/components/game/herd-game";
import { GlitchTitle } from "@/components/glitch-title";
import { NetworkBanner } from "@/components/network-banner";
import {
  getProgressServerSnapshot,
  getProgressSnapshot,
  markLevelComplete,
  subscribeProgress,
} from "@/lib/progress";

type View = "menu" | "level1" | "level2";

export default function Home() {
  const [view, setView] = useState<View>("menu");
  const progress = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getProgressServerSnapshot,
  );

  return (
    <main className="perspective-grid relative mx-auto flex w-full min-h-dvh max-w-lg flex-col gap-4 px-4 pb-8 pt-6">
      <div className="scanlines pointer-events-none absolute inset-0 overflow-hidden" />

      <header className="relative z-10 flex items-start justify-between gap-3">
        <GlitchTitle />
        <ConnectBar />
      </header>

      <NetworkBanner />

      {view === "menu" && (
        <>
          <p className="relative z-10 text-sm leading-relaxed text-text-dim">
            Swipe across the field to steer the neon herd. Flock dynamics push
            drones together — break through the gate before the signal fades.
          </p>

          <div className="relative z-10 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => setView("level1")}
              className="w-full rounded-2xl border-2 border-neon-cyan bg-neon-cyan/10 py-4 text-base font-semibold text-neon-cyan hover:bg-neon-cyan/20"
            >
              Level 1 — Calibration
            </button>
            <button
              type="button"
              disabled={!progress.level1Complete}
              onClick={() => setView("level2")}
              className="w-full rounded-2xl border-2 border-neon-magenta bg-neon-magenta/10 py-4 text-base font-semibold text-neon-magenta hover:bg-neon-magenta/20 disabled:cursor-not-allowed disabled:opacity-35"
            >
              Level 2 — Pulse Corridor
              {!progress.level1Complete ? " (locked)" : ""}
            </button>
          </div>

          <section className="relative z-10 mt-4 rounded-2xl border border-neon-amber/40 bg-bg-panel/80 p-4 backdrop-blur-sm">
            <p className="mb-2 text-xs uppercase tracking-widest text-text-dim">
              On-chain
            </p>
            <CheckInButton />
          </section>
        </>
      )}

      {view === "level1" && (
        <div className="relative z-10">
          <HerdGame
            level={1}
            onBack={() => setView("menu")}
            onWin={() => {
              markLevelComplete(1);
              setView("menu");
            }}
          />
        </div>
      )}

      {view === "level2" && (
        <div className="relative z-10">
          <HerdGame
            level={2}
            onBack={() => setView("menu")}
            onWin={() => {
              markLevelComplete(2);
              setView("menu");
            }}
          />
        </div>
      )}
    </main>
  );
}
