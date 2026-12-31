// Graphic charter styles for ha-time-capsule-card: 90 px banner, 40 px badge, 10 px tiles, transparent outline buttons.

export const TC_CSS = `
:host {
  display: block;
  --tc-accent: #b45309;
  --tc-ok: #15803d;
  --tc-amber: #d97706;
  --tc-idle: #64748b;
  --tc-tile: rgba(120, 120, 140, 0.08);
  --tc-border: rgba(120, 120, 140, 0.18);
}
ha-card { overflow: hidden; border-radius: 14px; color: var(--primary-text-color, #1e242c); }
ha-card.dark { --tc-tile: rgba(255, 255, 255, 0.06); --tc-border: rgba(255, 255, 255, 0.12); }
.banner { position: relative; height: 90px; display: flex; align-items: center; padding: 0 14px; box-sizing: border-box; overflow: hidden; }
.banner.plain { background: linear-gradient(135deg, rgba(180, 83, 9, 0.15), rgba(217, 119, 6, 0.06)); }
.scene { position: absolute; inset: 0; width: 100%; height: 100%; display: block; pointer-events: none; }
.scrim { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(255, 255, 255, 0.92) 0%, rgba(255, 255, 255, 0.72) 55%, rgba(255, 255, 255, 0.14) 100%); pointer-events: none; }
.banner.night .scrim { background: linear-gradient(90deg, rgba(18, 20, 32, 0.92) 0%, rgba(18, 20, 32, 0.72) 55%, rgba(18, 20, 32, 0.16) 100%); color: #f1f5f9; }
.banner.night .name, .banner.night .sub { color: #f8fafc; }
.head { position: relative; z-index: 1; display: flex; align-items: center; gap: 11px; min-width: 0; flex: 1; padding-right: 28px; }
.badge { width: 40px; height: 40px; border-radius: 999px; display: flex; align-items: center; justify-content: center; flex: 0 0 40px; background: rgba(180, 83, 9, 0.16); color: #b45309; }
.banner.night .badge { background: rgba(251, 191, 36, 0.22); color: #fcd34d; }
.titles { min-width: 0; flex: 1; }
.trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
.name { font-size: 15px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sub { font-size: 12px; opacity: 0.78; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pill { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: rgba(100, 116, 139, 0.15); color: var(--tc-idle); flex: 0 0 auto; }
.tone-ok .pill { background: rgba(21, 128, 61, 0.16); color: var(--tc-ok); }
.tone-amber .pill { background: rgba(217, 119, 6, 0.16); color: var(--tc-amber); }
.dot { width: 6px; height: 6px; border-radius: 999px; background: currentColor; }
.zoom { position: absolute; top: 8px; right: 8px; z-index: 2; width: 24px; height: 24px; padding: 0; border-radius: 999px; border: 1px solid rgba(120, 120, 140, 0.28); background: rgba(255, 255, 255, 0.75); backdrop-filter: blur(4px); color: #1e242c; display: flex; align-items: center; justify-content: center; cursor: pointer; }
.banner.night .zoom { background: rgba(20, 24, 38, 0.72); color: #f8fafc; border-color: rgba(255, 255, 255, 0.25); }
.body { padding: 12px 14px 14px; display: flex; flex-direction: column; gap: 10px; }
.list { display: flex; flex-direction: column; gap: 8px; }
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.tile { background: var(--tc-tile); border: 1px solid var(--tc-border); border-radius: 10px; padding: 9px 10px; }
.kv { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 12px; }
.kv strong { font-size: 13px; }
.sbadge { font-size: 11px; font-weight: 700; padding: 1px 7px; border-radius: 999px; background: rgba(100, 116, 139, 0.14); color: var(--tc-idle); }
.tone-ok .sbadge { background: rgba(21, 128, 61, 0.14); color: var(--tc-ok); }
.tone-amber .sbadge { background: rgba(217, 119, 6, 0.14); color: var(--tc-amber); }
.bar { height: 5px; border-radius: 999px; background: rgba(120, 120, 140, 0.18); overflow: hidden; margin-top: 6px; }
.bar > span { display: block; height: 100%; background: var(--tc-accent); border-radius: 999px; }
.tone-ok .bar > span { background: var(--tc-ok); }
button { background: transparent; border: 1px solid var(--tc-border); color: inherit; border-radius: 8px; padding: 4px 9px; font-size: 11px; font-weight: 600; cursor: pointer; }
button:hover { background: color-mix(in srgb, var(--tc-accent) 8%, transparent); }
.empty { text-align: center; padding: 16px 8px; font-size: 12px; opacity: 0.72; }
`;
