"use client";

import { useEffect, useState } from "react";

export function GlitchTitle() {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const id = window.setInterval(() => {
      if (Math.random() < 0.08) {
        setOffset({
          x: (Math.random() - 0.5) * 4,
          y: (Math.random() - 0.5) * 2,
        });
        window.setTimeout(() => setOffset({ x: 0, y: 0 }), 80);
      }
    }, 400);
    return () => window.clearInterval(id);
  }, []);

  return (
    <h1
      className="font-[family-name:var(--font-orbitron)] text-2xl sm:text-3xl font-bold tracking-tight text-neon-cyan neon-text-pulse"
      style={{
        textShadow: `${offset.x}px ${offset.y}px 0 color-mix(in srgb, var(--neon-magenta) 70%, transparent)`,
      }}
    >
      HERD BEHAVIOR
    </h1>
  );
}
