// What the full and the mini card share: redraws, folds, focus, visibility and translations.
import { STRINGS } from "./i18n/strings.js";

export const words = (h) => STRINGS[h?.language] || STRINGS[h?.language?.split("-")[0]] || STRINGS.en;

export const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const REDUCED = window.matchMedia?.("(prefers-reduced-motion: reduce)");
const FOUND_TTL = 5000;
const PLURALS = ["zero", "two", "few", "many", "other"];
let uidSeq = 0;

// The element just clicked stays under the pointer when a card above it folds: what scrolls the card (the page, not a
// list that was clicked) is moved by as much.
// Safari has no scroll anchoring, and Chromium's own correction is off for the time of the fold, or both would add up.
export function keepInPlace(card, target, draw) {
  const at = target?.getBoundingClientRect?.().top;
  let scroller = card;
  while (scroller && !(scroller.scrollHeight > scroller.clientHeight && /auto|scroll/.test(getComputedStyle(scroller).overflowY)))
    scroller = scroller.assignedSlot || scroller.parentElement || scroller.getRootNode().host;
  scroller ||= document.scrollingElement;
  const { overflowAnchor } = scroller.style;
  scroller.style.overflowAnchor = "none";
  draw();
  if (at != null && target.isConnected) scroller.scrollTop += target.getBoundingClientRect().top - at;
  requestAnimationFrame(() => {
    scroller.style.overflowAnchor = overflowAnchor;
  });
}

export class CardBase extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._uid = `${this.constructor.prefix}${++uidSeq}`;
    this._content = null;
    this._openFolds = new Set();
    this.open = false;
    this._onOutside = (ev) => {
      const path = ev.composedPath();
      if (!(this.open || this._openFolds.size) || path.includes(this)) return;
      keepInPlace(this, path[0], () => {
        this.open = false;
        this._openFolds.clear();
        this._render();
      });
    };
  }

  setConfig(config) {
    this._config = this._normalize(config || {});
    this._content = null;
    this._sig = null;
    this._found = null;
    if (this._config.zoom === false) this.open = false;
    this._configured?.();
    this._sync?.();
    this._render();
  }

  // The entities the card shows: a change of any other one draws nothing.
  _watched() {
    return [];
  }

  // What the discovery finds is kept: the states are searched again when the registry changes, or after 5 s.
  _discover(find) {
    const hass = this._hass;
    if (!hass) return find(null);
    const now = Date.now();
    if (!this._foundAt || this._foundReg !== hass?.entities || now - this._foundAt >= FOUND_TTL) {
      this._foundReg = hass?.entities;
      this._foundAt = now;
      this._found = find(hass);
    }
    return this._found;
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    const sig = [hass?.language, Boolean(hass?.themes?.darkMode), ...this._watched().map((id) => hass?.states?.[id])];
    if (this._sig && sig.length === this._sig.length && sig.every((v, i) => v === this._sig[i])) return;
    this._sig = sig;
    this._sync?.();
    this._render();
  }

  get hass() {
    return this._hass;
  }

  connectedCallback() {
    // Captured: the buttons of the other cards keep their clicks to themselves.
    document.addEventListener("click", this._onOutside, true);
    if (typeof IntersectionObserver === "function") {
      this._io = new IntersectionObserver((entries) => {
        const seen = entries.at(-1).isIntersecting;
        if (seen === this._visible) return;
        this._visible = seen;
        if (seen) this._render();
      });
      this._io.observe(this);
    } else this._visible = true;
    // What follows the clock is drawn again every minute, while it is on screen.
    if (this.constructor.ticks) this._timer = setInterval(() => this._visible && this._render(), 60_000);
    this._sync?.();
    this._render();
  }

  // Back on the page, the card is folded again.
  disconnectedCallback() {
    document.removeEventListener("click", this._onOutside, true);
    clearInterval(this._timer);
    this._io?.disconnect();
    this._io = null;
    this._visible = false;
    this.open = false;
    this._openFolds.clear();
    this._release?.();
  }

  // Four parts, each written again only when it changes: a new figure in the body leaves the scene, and its animations,
  // alone. `look` is the class of the header, `art` its scene, `head` its title and buttons, `body` what is below.
  _fill(className, parts) {
    const before = this._content ?? {};
    const after = { className, ...parts };
    if (Object.keys(after).every((k) => after[k] === before[k])) return false;
    this._content = after;
    let card = this.shadowRoot.querySelector("ha-card");
    if (!card) {
      const part = (name) => `<div class="part" data-part="${name}"></div>`;
      this.shadowRoot.innerHTML = `<style>.part { display: contents; }${this.constructor.css}</style><ha-card><header>${part("art")}${part("head")}</header>${part("body")}</ha-card>`;
      card = this.shadowRoot.querySelector("ha-card");
      card.addEventListener("click", (ev) => this._onClick(ev));
    }
    // A button written again: the one that had the focus gets it back, or the one now in its place.
    const FOCUSABLE = "button, [tabindex]";
    const focused = this.shadowRoot.activeElement;
    const at = focused ? [...card.querySelectorAll(FOCUSABLE)].indexOf(focused) : -1;
    const key = (el) => `${el.getAttribute("class")}|${JSON.stringify(el.dataset)}`;
    if (className !== before.className) card.className = className;
    if (after.look !== before.look) card.querySelector("header").className = after.look;
    for (const name of ["art", "head", "body"]) {
      if (after[name] !== before[name]) card.querySelector(`[data-part="${name}"]`).innerHTML = after[name];
    }
    if (at >= 0 && !focused.isConnected) {
      const all = [...card.querySelectorAll(FOCUSABLE)];
      const same = all.find((el) => key(el) === key(focused));
      (same || all[Math.min(at, all.length - 1)])?.focus({ preventScroll: true });
    }
    return true;
  }

  _onClick(ev) {
    if (ev.target.closest(".zoom")) {
      ev.stopPropagation();
      this.open = !this.open;
      this._render();
      return;
    }
    const fold = ev.target.closest("[data-fold]")?.dataset.fold;
    if (fold) {
      if (!this._openFolds.delete(fold)) this._openFolds.add(fold);
      this._render();
      return;
    }
    this._act?.(ev.target);
  }

  get _animate() {
    return this._config.animations !== false && !REDUCED?.matches;
  }

  _t(key, vars) {
    let str = words(this._hass)[key] ?? STRINGS.en[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) str = str.replaceAll(`{${k}}`, String(v));
    return str;
  }

  // « other » holds the forms of the language after « one », in the order of PLURALS, split by |.
  _plural(count, oneKey, otherKey) {
    const rules = new Intl.PluralRules(this._hass?.language || "en");
    const rule = rules.select(count);
    if (rule === "one") return this._t(oneKey, { count });
    const forms = this._t(otherKey, { count }).split("|");
    const at = PLURALS.filter((c) => rules.resolvedOptions().pluralCategories.includes(c)).indexOf(rule);
    return forms[Math.min(Math.max(at, 0), forms.length - 1)];
  }
}
