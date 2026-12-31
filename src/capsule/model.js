// Data model for ha-time-capsule-card: seal dates, countdowns, unlock progress, and memories.

const LAYOUTS = new Set(["vault", "timeline", "memories"]);

export function capsuleStatus(cap, nowMs = Date.now(), unlockedSet = new Set()) {
  const sealedAt = Date.parse(cap.sealed_at || "2026-01-01T00:00:00Z");
  const openAt = Date.parse(cap.open_at || "2027-01-01T00:00:00Z");
  const id = cap.id || cap.title || "capsule";
  const isOpened = Boolean(cap.opened || unlockedSet.has(id));
  const remainingMs = Math.max(0, openAt - nowMs);
  const ready = remainingMs === 0;
  const totalMs = Math.max(86400000, openAt - sealedAt);
  const elapsedPct = Math.min(100, Math.max(0, Math.round(((nowMs - sealedAt) / totalMs) * 100)));
  const days = Math.floor(remainingMs / 86400000);
  const hours = Math.floor((remainingMs % 86400000) / 3600000);
  const tone = isOpened ? "ok" : ready ? "amber" : "idle";
  return {
    id,
    title: cap.title || "Family Capsule",
    sealedAt: cap.sealed_at || "2026-01-01",
    openAt: cap.open_at || "2027-01-01",
    photos: Number(cap.photos) || 0,
    messages: Number(cap.messages) || 0,
    note: cap.note || "",
    author: cap.author || "Family",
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
    capsules: Array.isArray(config.capsules) ? config.capsules : [],
  };
}
