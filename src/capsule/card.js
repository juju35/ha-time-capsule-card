import { CardBase, esc } from "./base.js";
import { DoneList } from "./done.js";
import { TC_ICONS, capsuleScene, svgPath, zoomButton } from "./scene.js";
import { TC_CSS } from "./styles.js";
import { capsuleList, normalizeConfig } from "./model.js";

export class TimeCapsuleCard extends CardBase {
  static prefix = "tc";
  static css = TC_CSS;
  static ticks = true;

  static getStubConfig() {
    return {
      layout: "vault",
      capsules: [
        { id: "summer", title: "Summer 2026", sealed_at: "2026-06-01", open_at: "2027-06-01", photos: 24, messages: 6, author: "Family", note: "Lake trip memories" },
        { id: "grad", title: "Graduation", sealed_at: "2025-09-01", open_at: "2026-09-01", photos: 12, messages: 4, author: "Lea", note: "Letters for next year" },
      ],
    };
  }

  static getConfigElement() {
    return document.createElement("time-capsule-card-editor");
  }

  _normalize(config) {
    return normalizeConfig(config);
  }

  _configured() {
    this._done ??= new DoneList(() => this._render());
  }

  _sync() {
    if (this._config && this.isConnected) this._done.sync(this._hass, this._config.todo_entity);
  }

  _release() {
    this._done?.stop();
  }

  _watched() {
    return [this._config.todo_entity].filter(Boolean);
  }

  // Without a to-do list to keep it, nothing can be ticked off.
  get _canTick() {
    const list = this._hass?.states?.[this._config.todo_entity];
    return Boolean(list && !["unknown", "unavailable"].includes(list.state));
  }

  _act(target) {
    const name = target.closest("[data-done]")?.dataset.done;
    if (name && this._canTick) this._done.complete(this._hass, this._config.todo_entity, name);
  }

  _left(c) {
    if (c.days == null) return "—";
    const unit = (n, name) => n.toLocaleString(this._hass?.language || "en", { style: "unit", unit: name, unitDisplay: "narrow" });
    return `${unit(c.days, "day")} ${unit(c.hours, "hour")}`;
  }

  _date(d) {
    return d ? d.toLocaleDateString(this._hass?.language || "en", { day: "numeric", month: "short", year: "numeric" }) : "—";
  }

  getCardSize() {
    return this.mini && !this.open ? 2 : 5;
  }

  _vaultBody(items) {
    if (!items.length) return `<div class="empty">${esc(this._t("empty"))}</div>`;
    return `<div class="list">${items
      .map((c) => {
        const badge = c.isOpened ? this._t("opened") : c.ready ? this._t("ready") : this._left(c);
        const action = c.ready && !c.isOpened && this._canTick ? `<button type="button" data-done="${esc(c.todoKey)}">${esc(this._t("open_now"))}</button>` : "";
        return `<div class="tile tone-${c.tone}">
          <div class="kv"><strong>${esc(c.title)}</strong><span class="sbadge">${esc(badge)}</span></div>
          <div class="kv" style="margin-top:4px"><span>${c.photos} ${esc(this._t("photos"))} · ${c.messages} ${esc(this._t("messages"))}</span>${action}</div>
        </div>`;
      })
      .join("")}</div>`;
  }

  _timelineBody(items) {
    if (!items.length) return `<div class="empty">${esc(this._t("empty"))}</div>`;
    return `<div class="list">${items
      .map(
        (c) => `<div class="tile tone-${c.tone}">
          <div class="kv"><strong>${esc(c.title)}</strong><span>${esc(this._date(c.openAt))}</span></div>
          <div class="bar"><span style="width:${c.elapsedPct ?? 0}%"></span></div>
          <div class="kv" style="margin-top:4px"><span>${esc(this._date(c.sealedAt))}</span><span>${c.elapsedPct == null ? "" : `${c.elapsedPct} %`}</span></div>
        </div>`,
      )
      .join("")}</div>`;
  }

  _memoriesBody(items) {
    if (!items.length) return `<div class="empty">${esc(this._t("empty"))}</div>`;
    return `<div class="grid">${items
      .map(
        (c) => `<div class="tile tone-${c.tone}">
          <div class="kv"><strong>${esc(c.title)}</strong><span class="sbadge">${c.photos}</span></div>
          <div class="kv" style="margin-top:4px"><span>${c.isOpened ? esc(c.note || c.author) : esc(this._t("sealed_note"))}</span></div>
        </div>`,
      )
      .join("")}</div>`;
  }

  _render() {
    if (!this._config) return;
    const cfg = this._config;
    const hass = this._hass || { language: "en", states: {}, themes: { darkMode: false } };
    const dark = Boolean(hass.themes?.darkMode);
    const night = cfg.illustration_theme === "auto" ? dark : cfg.illustration_theme === "night";
    const items = capsuleList(cfg.capsules, Math.floor(Date.now() / 60_000) * 60_000, this._done.names());
    // The one the scene tells about: the next to open.
    const next = items.filter((c) => c.openAt && !c.isOpened).sort((a, b) => a.openAt - b.openAt)[0];
    const readyCount = items.filter((c) => c.ready && !c.isOpened).length;
    const tone = readyCount > 0 ? "amber" : items.some((c) => c.isOpened) ? "ok" : "idle";

    const title = cfg.title || this._t("card_title");
    const sub = items.length ? `${items.length} ${this._t("capsules_short")} · ${items.reduce((s, c) => s + c.photos, 0)} ${this._t("photos")}` : this._t("empty");
    const pillTxt = readyCount > 0 ? `${readyCount} ${this._t("ready")}` : `${items.length}`;

    const look = `banner${night ? " night" : ""}${cfg.illustration ? "" : " plain"} tone-${tone}`;
    const art = cfg.illustration ? `${capsuleScene({ night, uid: this._uid, left: next ? this._left(next).split(next.days ? " " : "\n")[0] : "", ready: readyCount > 0, year: String(next?.openAt?.getFullYear() ?? "") })}<div class="scrim"></div>` : "";
    const head = `<div class="head">
        <div class="badge">${svgPath(TC_ICONS.lock)}</div>
        <div class="titles">
          <div class="trow"><span class="name">${esc(title)}</span><span class="pill"><span class="dot"></span>${esc(pillTxt)}</span></div>
          <div class="sub">${esc(sub)}</div>
        </div>
      </div>
      ${this.mini && cfg.zoom ? zoomButton(this.open, (k) => this._t(k)) : ""}`;

    let body = "";
    if (!this.mini || this.open) {
      const inner = cfg.layout === "timeline" ? this._timelineBody(items) : cfg.layout === "memories" ? this._memoriesBody(items) : this._vaultBody(items);
      body = `<div class="body">${inner}</div>`;
    }

    this._fill(`${dark ? "dark" : ""} tone-${tone}`.trim(), { look, art, head, body });
  }
}
