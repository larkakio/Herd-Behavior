export type Vec2 = { x: number; y: number };

export type Agent = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  hue: number;
};

export type Rect = { x: number; y: number; w: number; h: number };

export type MovingHazard = Rect & { vx: number };

function dist(a: Vec2, b: Vec2) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function resolveCircleRect(
  ax: number,
  ay: number,
  r: number,
  b: Rect,
): { x: number; y: number; vx: number; vy: number } {
  const cx = clamp(ax, b.x, b.x + b.w);
  const cy = clamp(ay, b.y, b.y + b.h);
  let dx = ax - cx;
  let dy = ay - cy;
  const d = Math.hypot(dx, dy);
  if (d >= r || d < 1e-6) {
    if (d >= r) return { x: ax, y: ay, vx: 0, vy: 0 };
    dx = r;
    dy = 0;
  }
  const nx = dx / d;
  const ny = dy / d;
  const push = r - d;
  return {
    x: ax + nx * push,
    y: ay + ny * push,
    vx: nx * 80,
    vy: ny * 80,
  };
}

export function flockStep(
  agents: Agent[],
  flow: Vec2,
  obstacles: Rect[],
  moving: MovingHazard[],
  width: number,
  height: number,
  agentR: number,
  dt: number,
) {
  const sepR = agentR * 4;
  const neighR = agentR * 10;

  for (const a of agents) {
    let sx = 0;
    let sy = 0;
    let cx = 0;
    let cy = 0;
    let nx = 0;
    let ny = 0;
    let count = 0;

    for (const o of agents) {
      if (o === a) continue;
      const d = dist(a, o);
      if (d < sepR && d > 1e-6) {
        const f = (sepR - d) / sepR;
        sx += ((a.x - o.x) / d) * f * 2.2;
        sy += ((a.y - o.y) / d) * f * 2.2;
      }
      if (d < neighR) {
        cx += o.x;
        cy += o.y;
        nx += o.vx;
        ny += o.vy;
        count += 1;
      }
    }

    let ax = 0;
    let ay = 0;
    if (count > 0) {
      cx /= count;
      cy /= count;
      nx /= count;
      ny /= count;
      ax += (cx - a.x) * 0.018;
      ay += (cy - a.y) * 0.018;
      ax += (nx - a.vx) * 0.12;
      ay += (ny - a.vy) * 0.12;
    }
    ax += sx;
    ay += sy;
    ax += flow.x * 3.2;
    ay += flow.y * 3.2;

    a.vx += ax * dt * 60;
    a.vy += ay * dt * 60;

    const sp = Math.hypot(a.vx, a.vy);
    const maxSp = 220;
    if (sp > maxSp) {
      a.vx = (a.vx / sp) * maxSp;
      a.vy = (a.vy / sp) * maxSp;
    }

    a.x += a.vx * dt;
    a.y += a.vy * dt;

    a.x = clamp(a.x, agentR, width - agentR);
    a.y = clamp(a.y, agentR, height - agentR);

    for (const o of obstacles) {
      const res = resolveCircleRect(a.x, a.y, agentR, o);
      if (res.vx !== 0 || res.vy !== 0) {
        a.x = res.x;
        a.y = res.y;
        a.vx *= -0.35;
        a.vy *= -0.35;
        a.vx += res.vx * 0.01;
        a.vy += res.vy * 0.01;
      }
    }
    for (const m of moving) {
      const res = resolveCircleRect(a.x, a.y, agentR, m);
      if (res.vx !== 0 || res.vy !== 0) {
        a.x = res.x;
        a.y = res.y;
        a.vx *= -0.4;
        a.vy *= -0.4;
      }
    }
  }
}

export function tickMovingHazards(hazards: MovingHazard[], width: number, dt: number) {
  for (const h of hazards) {
    h.x += h.vx * dt;
    if (h.x <= 0) {
      h.x = 0;
      h.vx *= -1;
    } else if (h.x + h.w >= width) {
      h.x = width - h.w;
      h.vx *= -1;
    }
  }
}

export function countInExit(agents: Agent[], exit: Rect, agentR: number) {
  let n = 0;
  for (const a of agents) {
    const cx = a.x;
    const cy = a.y;
    if (
      cx >= exit.x + agentR &&
      cx <= exit.x + exit.w - agentR &&
      cy >= exit.y + agentR &&
      cy <= exit.y + exit.h - agentR
    ) {
      n += 1;
    }
  }
  return n;
}
