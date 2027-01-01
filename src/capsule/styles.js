export const TC_CSS = `
:host {
  display: block;
  --accent: #b45309;
  --ink: var(--primary-text-color, #1c222b);
  --muted: var(--secondary-text-color, #5a6577);
  --ok: var(--success-color, #1b8a4b);
  --amber: #c26d05;
  --red: #c9332b;
  --idle: #6b7280;
  font: 14px system-ui, -apple-system, sans-serif;
  color: var(--ink);
}
ha-card { display: block; overflow: hidden; position: relative; container: tccard / inline-size; }
:host::before { content: ""; display: grid; grid-template-columns: minmax(0, 400px); height: 0; }
.dark { --accent: #f59e0b; --ok: #3fbf74; --amber: #f59e0b; --red: #f26b63; --idle: #8b949e; }
.tone-ok { --c: var(--ok); }
.tone-amber { --c: var(--amber); }
.tone-alert { --c: var(--red); }
.tone-idle { --c: var(--idle); }
.icon { width: 18px; height: 18px; fill: currentColor; flex: none; }

.banner { position: relative; height: 90px; overflow: hidden; display: flex; align-items: center; padding: 0 12px; gap: 10px; }
.banner .scene { position: absolute; inset: 0 0 auto auto; width: max(100%, 520px); height: 90px; display: block; pointer-events: none; }
/* On a narrow card, what stands at the left of the scene would pass under the title. */
@container tccard (max-width: 480px) {
  .scene .wide { display: none; }
}
/* It stops above the ground bar, which keeps one plain colour. */
.banner .scrim {
  position: absolute; inset: 0 0 8px; pointer-events: none;
  background: linear-gradient(90deg, rgba(255,255,255,.95) 0%, rgba(255,255,255,.8) 38%, rgba(255,255,255,0) 62%);
}
.banner.night .scrim {
  background: linear-gradient(90deg, rgba(28,33,40,.95) 0%, rgba(28,33,40,.8) 38%, rgba(28,33,40,0) 62%);
}
.banner.plain { height: auto; padding: 12px; }
.banner.plain .scrim { display: none; }
.head { position: relative; z-index: 1; display: flex; align-items: center; gap: 10px; min-width: 0; max-width: 62%; padding-bottom: 6px; }
.banner.plain .head { max-width: 100%; padding-bottom: 0; flex: 1; }
.badge {
  width: 40px; height: 40px; border-radius: 50%; flex: none; display: grid; place-items: center;
  color: var(--c, var(--accent)); background: color-mix(in srgb, var(--c, var(--accent)) 16%, transparent);
}
.badge .icon { width: 22px; height: 22px; }
.titles { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.trow { display: flex; align-items: center; gap: 7px; min-width: 0; }
.name { font-size: 16px; font-weight: 700; line-height: 1.25; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.sub { font-size: 12px; line-height: 1.3; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pill {
  display: inline-flex; align-items: center; gap: 5px; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 600;
  line-height: 16px; white-space: nowrap; flex: none;
  background: color-mix(in srgb, var(--c, var(--accent)) 18%, rgba(255,255,255,.78));
  color: color-mix(in srgb, var(--c, var(--accent)) 72%, #0d2a45);
}
.night .pill {
  background: color-mix(in srgb, var(--c, var(--accent)) 28%, rgba(8,18,38,.55));
  color: color-mix(in srgb, var(--c, var(--accent)) 45%, #ffffff);
}
.dot { width: 6px; height: 6px; border-radius: 50%; background: var(--c, var(--accent)); flex: none; }

.zoom {
  all: unset; position: absolute; z-index: 2; top: 5px; right: 5px; width: 24px; height: 24px; border-radius: 50%;
  display: grid; place-items: center; cursor: pointer; color: #33506b; background: rgba(255,255,255,.55);
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px);
}
.night .zoom { color: #ffffff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
.zoom:hover { background: rgba(255,255,255,.75); }
.night .zoom:hover { background: rgba(255,255,255,.22); }
.zoom .icon { width: 16px; height: 16px; }
.zoom:focus-visible, button:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 2px; }

.body { padding: 12px 14px 14px; display: flex; flex-direction: column; gap: 10px; }
.kpis { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.list { display: flex; flex-direction: column; gap: 7px; }
.tile {
  background: color-mix(in srgb, var(--ink) 4%, transparent);
  border: 1px solid color-mix(in srgb, var(--ink) 9%, transparent);
  border-radius: 10px; padding: 9px 10px; min-width: 0;
}
.kv { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 12px; color: var(--muted); }
.kv strong { color: var(--ink); font-size: 13px; }
.sbadge {
  font-size: 11px; font-weight: 600; padding: 2px 7px; border-radius: 999px; white-space: nowrap; flex: none;
  color: var(--c, var(--accent)); background: color-mix(in srgb, var(--c, var(--accent)) 14%, transparent);
  font-variant-numeric: tabular-nums;
}
.bar { height: 5px; border-radius: 999px; background: color-mix(in srgb, var(--ink) 10%, transparent); margin-top: 6px; overflow: hidden; }
.bar > span { display: block; height: 100%; border-radius: 999px; background: var(--c, var(--accent)); }
button {
  color: inherit; background: transparent; border: 1px solid color-mix(in srgb, var(--ink) 18%, transparent);
  border-radius: 10px; padding: 5px 10px; font: inherit; font-size: 12px; font-weight: 500; cursor: pointer;
}
button:hover { background: color-mix(in srgb, var(--accent) 8%, transparent); }
.empty { padding: 14px; text-align: center; color: var(--muted); font-size: 13px; }

@container tccard (max-width: 340px) {
  .head { max-width: 100%; }
  .banner .scene { display: none; }
  .grid { grid-template-columns: 1fr; }
}

/* What moves in the header. « animations: false » stops it too (card-picker.js). */
/* Drawn by the animation alone: nothing of it shows when the card is still. */
.scene .glint, .scene .rays { opacity: 0; }
@media (prefers-reduced-motion: no-preference) {
  @keyframes glint { 0%, 10% { transform: translateX(-52px); opacity: 1; } 42%, 100% { transform: translateX(70px); opacity: 1; } }
  @keyframes rattle { 0%, 8%, 36%, 100% { transform: none; } 12%, 20%, 28% { transform: rotate(-9deg); } 16%, 24% { transform: rotate(9deg); } }
  @keyframes rays { 0%, 6%, 46%, 100% { opacity: 0; } 18%, 30% { opacity: 1; } }
  .scene .glint { animation: glint 5s ease-in-out infinite; }
  .scene .lock { transform-origin: 386px 70px; animation: rattle 5s ease-in-out infinite; }
  .scene .rays { animation: rays 5s ease-in-out infinite; }
}
`;
