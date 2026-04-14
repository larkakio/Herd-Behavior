"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { Agent, MovingHazard, Rect } from "@/components/game/simulation";
import {
  countInExit,
  flockStep,
  tickMovingHazards,
} from "@/components/game/simulation";

const WIN_RATIO = 0.72;
const WIN_FRAMES = 28;
const AGENT_R = 5;

type LevelDef = {
  agentCount: number;
  obstacles: Rect[];
  moving: MovingHazard[];
  timeLimitSec?: number;
};

function levelDef(level: 1 | 2, w: number, h: number): LevelDef {
  if (level === 1) {
    return {
      agentCount: 10,
      obstacles: [
        {
          x: w * 0.38,
          y: h * 0.35,
          w: w * 0.16,
          h: h * 0.28,
        },
      ],
      moving: [],
    };
  }
  return {
    agentCount: 18,
    obstacles: [
      { x: w * 0.22, y: h * 0.12, w: w * 0.12, h: h * 0.35 },
      { x: w * 0.52, y: h * 0.48, w: w * 0.14, h: h * 0.22 },
    ],
    moving: [
      {
        x: w * 0.3,
        y: h * 0.72,
        w: w * 0.2,
        h: 10,
        vx: 95,
      },
    ],
    timeLimitSec: 55,
  };
}

function spawnAgents(count: number, w: number, h: number): Agent[] {
  const agents: Agent[] = [];
  for (let i = 0; i < count; i++) {
    const t = (i / Math.max(count, 1)) * Math.PI * 2;
    agents.push({
      x: w * 0.12 + Math.cos(t) * 28 + (i % 4) * 6,
      y: h * 0.4 + Math.sin(t) * 36 + Math.floor(i / 4) * 8,
      vx: 0,
      vy: 0,
      hue: (160 + i * 17 + (i % 5) * 30) % 360,
    });
  }
  return agents;
}

export function HerdGame({
  level,
  onWin,
  onBack,
}: {
  level: 1 | 2;
  onWin: () => void;
  onBack: () => void;
}) {
  const onWinRef = useRef(onWin);
  useEffect(() => {
    onWinRef.current = onWin;
  }, [onWin]);

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const agentsRef = useRef<Agent[]>([]);
  const obstaclesRef = useRef<Rect[]>([]);
  const movingRef = useRef<MovingHazard[]>([]);
  const exitRef = useRef<Rect>({ x: 0, y: 0, w: 0, h: 0 });
  const flowRef = useRef({ x: 0, y: 0 });
  const winStreakRef = useRef(0);
  const pointerRef = useRef<{ active: boolean; lx: number; ly: number }>({
    active: false,
    lx: 0,
    ly: 0,
  });
  const timeLeftRef = useRef<number | undefined>(undefined);

  const [hud, setHud] = useState({ ratio: 0, won: false, lost: false });
  const [session, setSession] = useState(0);

  const resetSim = useCallback(
    (w: number, h: number) => {
      const def = levelDef(level, w, h);
      agentsRef.current = spawnAgents(def.agentCount, w, h);
      obstaclesRef.current = def.obstacles;
      movingRef.current = def.moving.map((m) => ({ ...m }));
      exitRef.current = {
        x: w * 0.82,
        y: h * 0.22,
        w: w * 0.14,
        h: h * 0.56,
      };
      flowRef.current = { x: 0, y: 0 };
      winStreakRef.current = 0;
      timeLeftRef.current = def.timeLimitSec;
    },
    [level],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let last = performance.now();
    let frameN = 0;
    let wonOnce = false;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width));
      // Container must have CSS height (see wrap min-h / aspect); avoid 0×0 canvas.
      const h = Math.max(1, Math.floor(rect.height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      resetSim(w, h);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    const applySwipe = (dx: number, dy: number) => {
      const m = Math.hypot(dx, dy);
      if (m < 4) return;
      const cap = 1.15;
      const nx = (dx / m) * Math.min(m * 0.004, cap);
      const ny = (dy / m) * Math.min(m * 0.004, cap);
      flowRef.current.x += nx;
      flowRef.current.y += ny;
      const f = Math.hypot(flowRef.current.x, flowRef.current.y);
      if (f > cap * 2.2) {
        flowRef.current.x = (flowRef.current.x / f) * cap * 2.2;
        flowRef.current.y = (flowRef.current.y / f) * cap * 2.2;
      }
    };

    const onDown = (cx: number, cy: number) => {
      pointerRef.current = { active: true, lx: cx, ly: cy };
    };
    const onUp = (cx: number, cy: number) => {
      if (!pointerRef.current.active) return;
      pointerRef.current.active = false;
      applySwipe(cx - pointerRef.current.lx, cy - pointerRef.current.ly);
    };

    canvas.addEventListener("pointerdown", (e) => {
      canvas.setPointerCapture(e.pointerId);
      const b = canvas.getBoundingClientRect();
      onDown(e.clientX - b.left, e.clientY - b.top);
    });
    canvas.addEventListener("pointerup", (e) => {
      const b = canvas.getBoundingClientRect();
      onUp(e.clientX - b.left, e.clientY - b.top);
    });
    canvas.addEventListener("pointercancel", (e) => {
      const b = canvas.getBoundingClientRect();
      onUp(e.clientX - b.left, e.clientY - b.top);
    });

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const w = canvas.width / (Math.min(window.devicePixelRatio || 1, 2));
      const h = canvas.height / (Math.min(window.devicePixelRatio || 1, 2));

      flowRef.current.x *= 0.94;
      flowRef.current.y *= 0.94;

      if (timeLeftRef.current !== undefined) {
        timeLeftRef.current -= dt;
        if (timeLeftRef.current <= 0) {
          setHud((s) => ({ ...s, lost: true }));
          cancelAnimationFrame(raf);
          return;
        }
      }

      frameN += 1;

      tickMovingHazards(movingRef.current, w, dt);
      flockStep(
        agentsRef.current,
        flowRef.current,
        obstaclesRef.current,
        movingRef.current,
        w,
        h,
        AGENT_R,
        dt,
      );

      const exit = exitRef.current;
      const inside = countInExit(agentsRef.current, exit, AGENT_R);
      const ratio = inside / agentsRef.current.length;
      if (ratio >= WIN_RATIO) {
        winStreakRef.current += 1;
        if (winStreakRef.current >= WIN_FRAMES && !wonOnce) {
          wonOnce = true;
          setHud({ ratio, won: true, lost: false });
          cancelAnimationFrame(raf);
          return;
        }
      } else {
        winStreakRef.current = 0;
      }

      if (frameN % 10 === 0) {
        setHud((s) => (s.won || s.lost ? s : { ...s, ratio }));
      }

      ctx.fillStyle = "#05060a";
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = "rgba(0, 240, 255, 0.15)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      ctx.fillStyle = "rgba(0, 255, 170, 0.12)";
      ctx.strokeStyle = "rgba(0, 240, 255, 0.55)";
      ctx.lineWidth = 2;
      ctx.fillRect(exit.x, exit.y, exit.w, exit.h);
      ctx.strokeRect(exit.x, exit.y, exit.w, exit.h);

      for (const o of obstaclesRef.current) {
        ctx.fillStyle = "rgba(255, 0, 170, 0.18)";
        ctx.strokeStyle = "rgba(255, 0, 170, 0.65)";
        ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.strokeRect(o.x, o.y, o.w, o.h);
      }
      for (const m of movingRef.current) {
        ctx.fillStyle = "rgba(184, 255, 0, 0.35)";
        ctx.strokeStyle = "rgba(184, 255, 0, 0.9)";
        ctx.fillRect(m.x, m.y, m.w, m.h);
        ctx.strokeRect(m.x, m.y, m.w, m.h);
      }

      for (const a of agentsRef.current) {
        ctx.beginPath();
        ctx.arc(a.x, a.y, AGENT_R, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${a.hue}, 95%, 58%, 0.95)`;
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.35)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.fillStyle = "rgba(0, 240, 255, 0.45)";
      ctx.font = "12px var(--font-space-grotesk), sans-serif";
      ctx.fillText(
        `SIGNAL: ${(ratio * 100).toFixed(0)}%  TARGET: ${(WIN_RATIO * 100).toFixed(0)}%`,
        10,
        20,
      );
      if (timeLeftRef.current !== undefined) {
        ctx.fillText(`TIME: ${Math.max(0, timeLeftRef.current).toFixed(0)}s`, 10, 36);
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [level, resetSim, session]);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex items-center justify-between gap-2 text-sm text-text-dim">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg border border-neon-magenta/40 px-3 py-1.5 text-neon-magenta hover:bg-neon-magenta/10"
        >
          Back
        </button>
        <span>
          Level {level} — Swipe across the field to steer the herd into the
          cyan gate.
        </span>
      </div>
      <div
        ref={wrapRef}
        className="relative h-[min(72dvh,640px)] min-h-[280px] w-full overflow-hidden rounded-xl border-2 border-neon-cyan/50 neon-frame sm:min-h-[360px]"
      >
        <canvas
          ref={canvasRef}
          className="block h-full min-h-[inherit] w-full touch-none bg-bg-deep"
        />
        {hud.won && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-bg-deep/85 backdrop-blur-sm px-4 text-center">
            <p className="font-[family-name:var(--font-orbitron)] text-xl text-neon-lime">
              SECTOR CLEARED
            </p>
            <button
              type="button"
              onClick={() => onWinRef.current()}
              className="rounded-xl border-2 border-neon-lime px-6 py-2 text-sm font-semibold text-neon-lime hover:bg-neon-lime/10"
            >
              Continue
            </button>
          </div>
        )}
        {hud.lost && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-bg-deep/88 backdrop-blur-sm">
            <p className="font-[family-name:var(--font-orbitron)] text-lg text-neon-magenta">
              SIGNAL LOST
            </p>
            <button
              type="button"
              onClick={() => {
                setHud({ ratio: 0, won: false, lost: false });
                setSession((s) => s + 1);
              }}
              className="rounded-lg border border-neon-cyan px-4 py-2 text-neon-cyan"
            >
              Retry
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
