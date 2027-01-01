import assert from "node:assert/strict";
import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { after, test } from "node:test";
import { chromium } from "playwright";

const distDir = new URL("../dist/", import.meta.url);
const hasDist = existsSync(new URL("time-capsule-card.js", distDir));

let server;
let baseUrl;
const browser = hasDist
  ? await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH, args: ["--disable-partial-raster"] }).catch((err) => {
      if (process.env.CI) throw err;
      return null;
    })
  : null;

if (browser) {
  server = createServer((req, res) => {
    const clean = (req.url || "/").split("?")[0].replace(/^\/+/, "");
    if (clean === "" || clean === "index.html") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end("<!doctype html><html><body><div id='root'></div></body></html>");
      return;
    }
    const file = new URL(clean, distDir);
    if (existsSync(file)) {
      res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
      res.end(readFileSync(file));
      return;
    }
    res.writeHead(404);
    res.end();
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
}

after(async () => {
  await browser?.close();
  server?.close();
});

const SAMPLE_CONFIG = {
  layout: "vault",
  capsules: [
    { id: "c1", title: "Summer Trip", sealed_at: "2026-06-01", open_at: "2027-06-01", photos: 18, messages: 5, note: "Beach photos" },
    { id: "c2", title: "New Year", sealed_at: "2025-01-01", open_at: "2026-01-01", photos: 9, messages: 3, note: "Wishes" },
  ],
};

test("renders all 3 layouts, mini-card zoom, and preserves scroll & DOM on identical hass updates", { skip: !browser && "no Chromium" }, async () => {
  const page = await browser.newPage({ viewport: { width: 500, height: 420 } });
  await page.goto(baseUrl);
  await page.addScriptTag({ url: `${baseUrl}/time-capsule-card.js` });

  const res = await page.evaluate(async (cfg) => {
    const frames = async (n) => {
      while (n--) await new Promise(requestAnimationFrame);
    };
    document.scrollingElement.style.overflowAnchor = "none";
    const root = document.getElementById("root");
    root.innerHTML = '<div style="height:800px"></div>';

    const results = {};
    for (const layout of ["vault", "timeline", "memories"]) {
      const el = document.createElement("time-capsule-card");
      el.setConfig({ ...cfg, layout });
      el.hass = { language: "en", states: {}, themes: { darkMode: false } };
      root.appendChild(el);
      await frames(2);
      results[layout] = el.shadowRoot.querySelectorAll(".tile").length;
    }

    const mini = document.createElement("time-capsule-mini-card");
    mini.setConfig(cfg);
    mini.hass = { language: "en", states: {}, themes: { darkMode: false } };
    root.appendChild(mini);
    await frames(2);
    const collapsed = !mini.shadowRoot.querySelector(".body");
    mini.shadowRoot.querySelector(".zoom").click();
    await frames(2);
    const expanded = !!mini.shadowRoot.querySelector(".body");

    window.scrollTo(0, 1e6);
    await frames(2);
    const beforeScroll = [window.scrollY, mini.offsetHeight];
    const cardRef = mini.shadowRoot.querySelector("ha-card");
    const firstTile = mini.shadowRoot.querySelector(".tile");
    mini.hass = { language: "en", states: { "sensor.unrelated": { state: "1", attributes: {} } }, themes: { darkMode: false } };
    await frames(2);
    const sameCard = mini.shadowRoot.querySelector("ha-card") === cardRef;
    const sameTile = mini.shadowRoot.querySelector(".tile") === firstTile;
    const afterScroll = [window.scrollY, mini.offsetHeight];

    return { results, collapsed, expanded, sameCard, sameTile, beforeScroll, afterScroll };
  }, SAMPLE_CONFIG);

  assert.equal(res.results.vault, 2);
  assert.equal(res.results.timeline, 2);
  assert.equal(res.results.memories, 2);
  assert.equal(res.collapsed, true);
  assert.equal(res.expanded, true);
  assert.equal(res.sameCard, true);
  assert.equal(res.sameTile, true);
  assert.deepEqual(res.afterScroll, res.beforeScroll);
  await page.close();
});

test("loads split French i18n bundle asynchronously", { skip: !browser && "no Chromium" }, async () => {
  const page = await browser.newPage({ viewport: { width: 500, height: 420 } });
  await page.goto(baseUrl);
  await page.addScriptTag({ url: `${baseUrl}/time-capsule-card.js` });

  const title = await page.evaluate(async (cfg) => {
    const el = document.createElement("time-capsule-card");
    el.setConfig(cfg);
    el.hass = { language: "fr", states: {}, themes: { darkMode: false } };
    document.getElementById("root").appendChild(el);
    await new Promise((r) => setTimeout(r, 150));
    return el.shadowRoot.querySelector(".name")?.textContent;
  }, SAMPLE_CONFIG);

  assert.equal(title, "Capsule temporelle");
  await page.close();
});
