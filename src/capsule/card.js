import { TC_ICONS, capsuleScene, svgPath, zoomButton } from "./scene.js";
import { TC_CSS } from "./styles.js";
import { capsuleStatus, normalizeConfig } from "./model.js";
import { STRINGS } from "./i18n/strings.js";

export const tcWords = (h) => STRINGS[h?.language] || STRINGS[h?.language?.split("-")[0]] || STRINGS.en;

export const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

let uidSeq = 0;

export class TimeCapsuleCard extends HTMLElement {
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

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._uid = `tc${++uidSeq}`;
    this._content = null;
    this._hassSig = null;
    this._unlocked = new Set();
    this.open = false;
  }

  setConfig(config) {
    this._config = normalizeConfig(config);
    this._content = null;
    if (this._config.zoom === false) this.open = false;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    const ids = [];
    const sig = [hass?.language, Boolean(hass?.themes?.darkMode), ...ids.map((id) => hass?.states?.[id])];
    if (this._hassSig && sig.length === this._hassSig.length && sig.every((v, i) => v === this._hassSig[i])) return;
    this._hassSig = sig;
    this._render();
  }

  get hass() {
    return this._hass;
  }

  getCardSize() {
    return this.mini && !this.open ? 2 : 5;
  }

  connectedCallback() {
    this._timer = setInterval(() => this._render(), 60_000);
    this._render();
  }

  disconnectedCallback() {
    clearInterval(this._timer);
    this._timer = null;
  }

  _fill(className, html) {
    const content = `${className}\n${html}`;
    if (content === this._content) return false;
    this._content = content;
    let card = this.shadowRoot.querySelector("ha-card");
    if (!card) {
      this.shadowRoot.innerHTML = `<style>${TC_CSS}</style><ha-card class="${className}">${html}</ha-card>`;
      card = this.shadowRoot.querySelector("ha-card");
      card.addEventListener("click", (ev) => {
        const zoom = ev.target.closest(".zoom");
        if (zoom) {
          ev.stopPropagation();
          this.open = !this.open;
          this._render();
          if (ev.detail === 0) this.shadowRoot.querySelector(".zoom")?.focus({ preventScroll: true });
          return;
        }
        const btn = ev.target.closest("button[data-unlock]");
        if (btn) {
          this._unlocked.add(btn.dataset.unlock);
          this._render();
        }
      });
      return true;
    }
    card.className = className;
    card.innerHTML = html;
    return true;
  }

  _t(key) {
    return tcWords(this._hass)[key] ?? STRINGS.en[key] ?? key;
  }

  _vaultBody(items) {
    if (!items.length) return `<div class="empty">${esc(this._t("empty"))}</div>`;
    return `<div class="list">${items
      .map((c) => {
        const badge = c.isOpened ? this._t("opened") : c.ready ? this._t("ready") : `${c.days}d ${c.hours}h`;
        const action = c.ready && !c.isOpened ? `<button type="button" data-unlock="${esc(c.id)}">${esc(this._t("open_now"))}</button>` : "";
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
          <div class="kv"><strong>${esc(c.title)}</strong><span>${esc(c.openAt)}</span></div>
          <div class="bar"><span style="width:${c.elapsedPct}%"></span></div>
          <div class="kv" style="margin-top:4px"><span>${esc(c.sealedAt)}</span><span>${c.elapsedPct}%</span></div>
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
    const items = cfg.capsules.map((c) => capsuleStatus(c, Math.floor(Date.now() / 60_000) * 60_000, this._unlocked));
    const readyCount = items.filter((c) => c.ready && !c.isOpened).length;
    const tone = readyCount > 0 ? "amber" : items.some((c) => c.isOpened) ? "ok" : "idle";

    const title = cfg.title || this._t("card_title");
    const sub = items.length ? `${items.length} ${this._t("capsules_short")} · ${items.reduce((s, c) => s + c.photos, 0)} ${this._t("photos")}` : this._t("empty");
    const pillTxt = readyCount > 0 ? `${readyCount} ${this._t("ready")}` : `${items.length}`;

    const header = `<header class="banner${night ? " night" : ""}${cfg.illustration ? "" : " plain"} tone-${tone}">
      ${cfg.illustration ? `${capsuleScene({ layout: cfg.layout, night, uid: this._uid })}<div class="scrim"></div>` : ""}
      <div class="head">
        <div class="badge">${svgPath(TC_ICONS.lock)}</div>
        <div class="titles">
          <div class="trow"><span class="name">${esc(title)}</span><span class="pill"><span class="dot"></span>${esc(pillTxt)}</span></div>
          <div class="sub">${esc(sub)}</div>
        </div>
      </div>
      ${this.mini && cfg.zoom ? zoomButton(this.open, (k) => this._t(k)) : ""}
    </header>`;

    let body = "";
    if (!this.mini || this.open) {
      const inner = cfg.layout === "timeline" ? this._timelineBody(items) : cfg.layout === "memories" ? this._memoriesBody(items) : this._vaultBody(items);
      body = `<div class="body">${inner}</div>`;
    }

    this._fill(`${dark ? "dark" : ""} tone-${tone}`.trim(), `${header}${body}`);
  }
}
