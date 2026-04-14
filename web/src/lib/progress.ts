const STORAGE_KEY = "herd-behavior-progress";

export type HerdProgress = {
  level1Complete: boolean;
  level2Complete: boolean;
};

const defaultProgress: HerdProgress = {
  level1Complete: false,
  level2Complete: false,
};

const listeners = new Set<() => void>();

/**
 * Stable snapshot for SSR / getServerSnapshot.
 * React requires the same reference on every call or hydration loops.
 */
const serverSnapshot: HerdProgress = Object.freeze({
  ...defaultProgress,
});

/** Client cache: same reference until localStorage-derived values change. */
let clientSnapshot: HerdProgress | null = null;

function notify() {
  for (const l of listeners) l();
}

export function subscribeProgress(onStoreChange: () => void) {
  listeners.add(onStoreChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      clientSnapshot = null;
      onStoreChange();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(onStoreChange);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

/**
 * Must return the same object reference when underlying data is unchanged
 * (React compares snapshots with Object.is).
 */
export function getProgressSnapshot(): HerdProgress {
  const next = loadProgress();
  if (
    clientSnapshot !== null &&
    clientSnapshot.level1Complete === next.level1Complete &&
    clientSnapshot.level2Complete === next.level2Complete
  ) {
    return clientSnapshot;
  }
  clientSnapshot = {
    level1Complete: next.level1Complete,
    level2Complete: next.level2Complete,
  };
  return clientSnapshot;
}

export function getProgressServerSnapshot(): HerdProgress {
  return serverSnapshot;
}

export function loadProgress(): HerdProgress {
  if (typeof window === "undefined") return { ...defaultProgress };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultProgress };
    const parsed = JSON.parse(raw) as Partial<HerdProgress>;
    return {
      level1Complete: Boolean(parsed.level1Complete),
      level2Complete: Boolean(parsed.level2Complete),
    };
  } catch {
    return { ...defaultProgress };
  }
}

export function saveProgress(p: HerdProgress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
}

export function markLevelComplete(level: 1 | 2) {
  const cur = loadProgress();
  const next: HerdProgress = {
    level1Complete: level === 1 ? true : cur.level1Complete,
    level2Complete: level === 2 ? true : cur.level2Complete,
  };
  saveProgress(next);
  clientSnapshot = null;
  notify();
  return next;
}
