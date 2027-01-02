// Data model for ha-time-capsule-card: seal dates, countdowns, unlock progress, and memories.

const LAYOUTS = new Set(["vault", "timeline", "memories"]);

// A date alone is a day of the browser's calendar, not midnight UTC.
const asDate = (v) => {
  if (!v) return null;
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? `${v}T00:00:00` : v);
  return Number.isNaN(d.getTime()) ? null : d;
};

export function capsuleList(capsules, nowMs, unlockedSet) {
  const counts = new Map();
  const seen = new Set();
  for (const cap of capsules) {
    const title = cap.title || "Time capsule";
    counts.set(title, (counts.get(title) ?? 0) + 1);
  }
  return capsules.map((cap, index) => {
    const title = cap.title || "Time capsule";
    const todoKey = counts.get(title) > 1 ? String(cap.id || `capsule-${index}`) : title;
    // Ticked off by its title before another one took the same: it is the first of them.
    const first = !seen.has(title);
    seen.add(title);
    return capsuleStatus(first && unlockedSet.has(title) ? { ...cap, opened: true } : cap, nowMs, unlockedSet, todoKey);
  });
}

export function capsuleStatus(cap, nowMs = Date.now(), unlockedSet = new Set(), todoKey = cap.title || "Time capsule") {
  const sealedAt = asDate(cap.sealed_at);
  const openAt = asDate(cap.open_at);
  const title = cap.title || "Time capsule";
  const id = cap.id || todoKey;
  const isOpened = Boolean(cap.opened || unlockedSet.has(id) || unlockedSet.has(todoKey));
  // Without an opening date, a capsule has no countdown and stays sealed.
  const remainingMs = openAt ? Math.max(0, openAt - nowMs) : null;
  const ready = remainingMs === 0;
  const totalMs = openAt && sealedAt ? Math.max(1, openAt - sealedAt) : null;
  const elapsedPct = totalMs ? Math.min(100, Math.max(0, Math.round(((nowMs - sealedAt) / totalMs) * 100))) : null;
  const days = remainingMs == null ? null : Math.floor(remainingMs / 86400000);
  const hours = remainingMs == null ? null : Math.floor((remainingMs % 86400000) / 3600000);
  const tone = isOpened ? "ok" : ready ? "amber" : "idle";
  return {
    id,
    title,
    todoKey,
    sealedAt,
    openAt,
    photos: Number(cap.photos) || 0,
    messages: Number(cap.messages) || 0,
    note: cap.note || "",
    author: cap.author || "",
    ready,
    isOpened,
    days,
    hours,
    elapsedPct,
    tone,
  };
}

export function normalizeConfig(config = {}) {
  const layout = LAYOUTS.has(config.layout) ? config.layout : "vault";
  const theme = ["auto", "day", "night"].includes(config.illustration_theme) ? config.illustration_theme : "auto";
  return {
    ...config,
    layout,
    illustration: config.illustration !== false,
    illustration_theme: theme,
    zoom: config.zoom !== false,
    capsules: Array.isArray(config.capsules) ? config.capsules.filter((c) => c && typeof c === "object") : [],
  };
}
