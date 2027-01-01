// What a dashboard does to a card: many updates, a page scrolled down, a view left and opened again.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, test } from "node:test";
import * as playwright from "playwright";

// BROWSER=webkit runs them on Safari's engine.
const engine = process.env.BROWSER === "webkit" ? "webkit" : "chromium";
const browser = await playwright[engine].launch(engine === "chromium" ? { executablePath: process.env.CHROMIUM_PATH } : {}).catch((err) => {
  if (process.env.CI) throw err;
  return null;
});
after(() => browser?.close());

const CONFIG = {"todo_entity": "todo.list", "capsules": [{"title": "Trip", "open_at": "2020-01-01"}]};
const STATES = {"todo.list": {"state": "1", "attributes": {}}};
// An entity the card shows, with a first value, the same one to the eye, and another one.
const LIVE = null;

async function open() {
  const page = await browser.newPage({ viewport: { width: 500, height: 500 } });
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(e.message));
  await page.setContent('<html lang="en"><body style="margin:0"><div id="root"></div></body></html>');
  // Like the real one, the stand-in renders its slot a moment after it is created.
  await page.evaluate(() => {
    customElements.define(
      "ha-card",
      class extends HTMLElement {
        connectedCallback() {
          if (this.shadowRoot) return;
          const shadow = this.attachShadow({ mode: "open" });
          queueMicrotask(() => {
            shadow.innerHTML = "<style>:host { display: block; }</style><slot></slot>";
          });
        }
      },
    );
    window.frames2 = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    window.calls = [];
    window.makeHass = (states, dark = false) => ({
      language: "en",
      themes: { darkMode: dark },
      entities: {},
      states,
      callService: async (...args) => window.calls.push(args),
    });
  });
  await page.addScriptTag({ content: readFileSync(new URL("../dist/time-capsule-card.js", import.meta.url), "utf8") });
  return page;
}

const skip = !browser && "no browser";

test("other entities, and decimals nobody sees, write nothing", { skip }, async () => {
  const page = await open();
  const out = await page.evaluate(
    async ({ CONFIG, STATES, LIVE }) => {
      const el = document.createElement("time-capsule-card");
      el.setConfig(CONFIG);
      el.hass = makeHass(STATES);
      document.getElementById("root").append(el);
      await frames2();
      let writes = 0;
      new MutationObserver((list) => {
        writes += list.length;
      }).observe(el.shadowRoot, { childList: true, subtree: true, attributes: true, characterData: true });
      for (let i = 0; i < 100; i++) el.hass = makeHass({ ...STATES, "sensor.other": { state: String(i), attributes: {} } });
      await frames2();
      const r = { other: writes };
      if (LIVE) {
        const [id, same, next] = LIVE;
        const text = () => el.shadowRoot.querySelector("ha-card").textContent;
        const before = text();
        el.hass = makeHass({ ...STATES, [id]: { ...STATES[id], state: same } });
        await frames2();
        r.same = writes;
        el.hass = makeHass({ ...STATES, [id]: { ...STATES[id], state: next } });
        await frames2();
        r.changed = text() !== before;
      }
      return r;
    },
    { CONFIG, STATES, LIVE },
  );
  assert.equal(out.other, 0);
  if (LIVE) {
    assert.equal(out.same, 0);
    assert.ok(out.changed, "a visible change is drawn");
  }
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("the page stays where it is when the card is drawn again, and the focus too", { skip }, async () => {
  const page = await open();
  for (const tag of ["time-capsule-card", "time-capsule-mini-card"]) {
    const out = await page.evaluate(
      async ({ tag, CONFIG, STATES }) => {
        const root = document.getElementById("root");
        document.scrollingElement.style.overflowAnchor = "none";
        root.innerHTML = '<div style="height:900px"></div>';
        const el = document.createElement(tag);
        el.setConfig(CONFIG);
        el.hass = makeHass(STATES);
        root.append(el);
        await frames2();
        window.scrollTo(0, 1e6);
        await frames2();
        const y = scrollY;
        const card = el.shadowRoot.querySelector("ha-card");
        const button = el.shadowRoot.querySelector("button");
        button?.focus({ preventScroll: true });
        let lowest = y;
        for (let i = 0; i < 10; i++) {
          el.hass = makeHass(STATES, i % 2 === 0);
          el.getBoundingClientRect();
          lowest = Math.min(lowest, scrollY);
          await frames2();
          lowest = Math.min(lowest, scrollY);
        }
        return { y, lowest, card: card === el.shadowRoot.querySelector("ha-card"), focus: !button || Boolean(el.shadowRoot.activeElement) };
      },
      { tag, CONFIG, STATES },
    );
    assert.ok(out.y > 0);
    assert.equal(out.lowest, out.y, tag);
    assert.ok(out.card && out.focus, tag);
  }
  await page.close();
});

test("the mini card comes back folded, and a preview waits to be seen", { skip }, async () => {
  const page = await open();
  const out = await page.evaluate(
    async ({ CONFIG, STATES }) => {
      const root = document.getElementById("root");
      const mini = document.createElement("time-capsule-mini-card");
      mini.setConfig(CONFIG);
      mini.hass = makeHass(STATES);
      root.append(mini);
      await frames2();
      mini.shadowRoot.querySelector(".zoom").click();
      const open = Boolean(mini.shadowRoot.querySelector(".body"));
      mini.remove();
      root.append(mini);
      await frames2();
      const folded = !mini.shadowRoot.querySelector(".body");

      const picker = document.createElement("hui-card-picker");
      picker.attachShadow({ mode: "open" }).innerHTML = '<div style="height:3000px"></div>';
      root.append(picker);
      const config = customElements.get("time-capsule-card").getStubConfig(makeHass({}));
      const preview = document.createElement("time-capsule-card");
      preview.setConfig(config);
      preview.hass = makeHass(STATES);
      picker.shadowRoot.append(preview);
      await frames2();
      return { open, folded, waits: !preview._hass };
    },
    { CONFIG, STATES },
  );
  assert.deepEqual(out, { open: true, folded: true, waits: true });
  await page.close();
});

test("without options, and with empty lines in its lists, the card shows nothing made up", { skip }, async () => {
  const page = await open();
  const out = await page.evaluate(async (lists) => {
    const texts = [];
    for (const config of [{}, lists]) {
      const el = document.createElement("time-capsule-card");
      el.setConfig(config);
      el.hass = makeHass({});
      document.getElementById("root").append(el);
      await frames2();
      texts.push(el.shadowRoot.querySelector("ha-card").textContent);
    }
    return texts;
  }, {"capsules": [null, {"title": "X", "open_at": "bad"}]});
  for (const text of out) assert.doesNotMatch(text, /undefined|NaN|null|Family|2026/);
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("an item ticked off is completed in the to-do list", { skip }, async () => {
  const page = await open();
  const out = await page.evaluate(
    async ({ CONFIG, STATES }) => {
      const make = (config) => {
        const el = document.createElement("time-capsule-card");
        el.setConfig(config);
        document.getElementById("root").append(el);
        return el;
      };
      let send;
      const hass = { ...makeHass(STATES), connection: { subscribeMessage: async (cb) => {
        send = cb;
        return () => { send = null; };
      } } };
      const el = make(CONFIG);
      el.hass = hass;
      await frames2();
      send({ items: [] });
      el.shadowRoot.querySelector("[data-done]").click();
      await frames2();
      const sent = calls.map((c) => [c[1], c[2].item]);
      send({ items: [{ uid: "1", summary: "Trip", status: "completed" }] });
      const left = el.shadowRoot.querySelectorAll("[data-done]").length;
      el.remove();
      await frames2();
      const bare = make({ ...CONFIG, todo_entity: undefined });
      bare.hass = makeHass({});
      return { sent, left, stopped: send === null, bare: bare.shadowRoot.querySelectorAll("[data-done]").length };
    },
    { CONFIG, STATES },
  );
  assert.deepEqual(out, { sent: [["add_item", "Trip"], ["update_item", "Trip"]], left: 0, stopped: true, bare: 0 });
  await page.close();
});

test("a click elsewhere folds the mini card, and what was clicked stays under the pointer", { skip }, async () => {
  for (const overflowAnchor of ["auto", "none"]) {
    const page = await open();
    const at = await page.evaluate(
      async ({ CONFIG, STATES, overflowAnchor }) => {
        document.documentElement.style.overflowAnchor = overflowAnchor;
        const root = document.getElementById("root");
        const mini = document.createElement("time-capsule-mini-card");
        mini.setConfig(CONFIG);
        mini.hass = makeHass(STATES);
        const next = document.createElement("button");
        next.id = "next";
        next.style.cssText = "display:block;height:40px;margin-bottom:3000px";
        root.append(mini, next);
        await frames2();
        mini.shadowRoot.querySelector(".zoom").click();
        await frames2();
        // Scrolled down: the unfolded card is above, out of sight or nearly.
        scrollTo(0, next.offsetTop - 20);
        await frames2();
        return { top: next.getBoundingClientRect().top, height: mini.offsetHeight, open: mini.open };
      },
      { CONFIG, STATES, overflowAnchor },
    );
    await page.click("#next");
    const after = await page.evaluate(async () => {
      await frames2();
      const mini = document.querySelector("time-capsule-mini-card");
      const next = document.getElementById("next");
      return { top: next.getBoundingClientRect().top, height: mini.offsetHeight, open: mini.open, y: scrollY };
    });
    assert.deepEqual([at.open, after.open], [true, false]);
    assert.ok(after.height < at.height, "folded");
    // At the top of the page, there is nothing left to scroll.
    assert.ok(Math.abs(after.top - at.top) < 1 || after.y === 0, `${overflowAnchor}: moved from ${at.top} to ${after.top}`);
    await page.close();
  }
});

test("a list clicked elsewhere keeps its own place when the card folds", { skip }, async () => {
  const page = await open();
  const out = await page.evaluate(
    async ({ CONFIG, STATES }) => {
      const root = document.getElementById("root");
      const mini = document.createElement("time-capsule-mini-card");
      mini.setConfig(CONFIG);
      mini.hass = makeHass(STATES);
      const list = document.createElement("div");
      list.style.cssText = "height:200px;overflow:auto;margin-bottom:3000px";
      list.innerHTML = '<div style="height:600px"></div><button style="height:40px">x</button><div style="height:600px"></div>';
      root.append(mini, list);
      await frames2();
      mini.shadowRoot.querySelector(".zoom").click();
      list.scrollTop = 560;
      await frames2();
      const at = list.scrollTop;
      list.querySelector("button").click();
      await frames2();
      return { open: mini.open, moved: list.scrollTop - at };
    },
    { CONFIG, STATES },
  );
  assert.deepEqual(out, { open: false, moved: 0 });
  await page.close();
});

test("a change of the body leaves the scene alone", { skip }, async () => {
  const page = await open();
  const kept = await page.evaluate(
    async ({ CONFIG, STATES }) => {
      const el = document.createElement("time-capsule-card");
      el.setConfig(CONFIG);
      el.hass = makeHass(STATES);
      document.getElementById("root").append(el);
      await frames2();
      const scene = el.shadowRoot.querySelector(".scene");
      el._fill(el._content.className, { ...el._content, body: "<p>other</p>" });
      return Boolean(scene) && scene === el.shadowRoot.querySelector(".scene") && el.shadowRoot.querySelector("p").textContent === "other";
    },
    { CONFIG, STATES },
  );
  assert.equal(kept, true);
  await page.close();
});

test("a double click adds one item", { skip }, async () => {
  const page = await open();
  const calls = await page.evaluate(async () => {
    const el = document.createElement("time-capsule-card");
    el.setConfig({ todo_entity: "todo.x", capsules: [{ title: "Trip", open_at: "2020-01-01" }] });
    const hass = makeHass({ "todo.x": { state: "0", attributes: {} } });
    hass.connection = { subscribeMessage: async () => () => {} };
    el.hass = hass;
    document.getElementById("root").append(el);
    await frames2();
    for (let i = 0; i < 2; i++) el.shadowRoot.querySelector("[data-done]").click();
    await frames2();
    return window.calls.map((c) => c[1]);
  });
  assert.deepEqual(calls, ["add_item", "update_item"]);
  await page.close();
});
