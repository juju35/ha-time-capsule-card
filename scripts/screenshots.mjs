// Generates light + dark screenshots for ha-time-capsule-card and the GIFs of its header (needs ffmpeg; run in CI by the Screenshots workflow).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { recordGif } from "./gif.mjs";

// The example of the README, with the states of its entities.
const MOCK_CFG = {
  "todo_entity": "todo.capsules",
  "capsules": [
    {
      "title": "Summer Trip",
      "sealed_at": "2026-06-01",
      "open_at": "2027-06-01",
      "photos": 24,
      "messages": 6,
      "note": "Lake trip"
    },
    {
      "title": "Graduation",
      "sealed_at": "2025-09-01",
      "open_at": "2026-09-01",
      "photos": 12,
      "messages": 4,
      "note": "Letters"
    }
  ]
};
const MOCK_STATES = {
  "todo.capsules": {
    "state": "0",
    "attributes": {}
  }
};

mkdirSync("screenshots", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--disable-partial-raster"],
});

try {
  const page = await browser.newPage({ viewport: { width: 460, height: 800 } });
  await page.route("https://capsule.test/**", (route) => {
    const file = new URL(route.request().url()).pathname.slice(1);
    if (file.startsWith("time-capsule-card")) {
      return route.fulfill({ path: `dist/${file}`, contentType: "text/javascript; charset=utf-8" });
    }
    return route.fulfill({
      contentType: "text/html",
      body: `<meta charset="utf-8"><style>
        body { margin: 0; padding: 16px; background: var(--bg, #eef1f5); }
        ha-card { border-radius: 14px; background: var(--card-background-color, #fff); box-shadow: 0 2px 10px rgba(0,0,0,.12); }
      </style><div id="root"></div><script src="/time-capsule-card.js"></script>`,
    });
  });

  // The captures do not follow the calendar.
  await page.clock.setFixedTime(new Date("2027-01-02T10:00:00"));
  await page.goto("https://capsule.test/");
  await page.evaluate(() => {
    customElements.define(
      "ha-card",
      class extends HTMLElement {
        connectedCallback() {
          if (this.shadowRoot) return;
          const root = this.attachShadow({ mode: "open" });
          queueMicrotask(() => root.append(document.createElement("slot")));
        }
      },
    );
  });

  // The colours of the light or the dark theme, for the page and the card.
  const paint = (dark) =>
    page.evaluate((dark) => {
      document.body.style.setProperty("--bg", dark ? "#11151b" : "#eef1f5");
      document.body.style.setProperty("--card-background-color", dark ? "#1c2128" : "#ffffff");
      document.body.style.setProperty("--primary-text-color", dark ? "#e6ebf2" : "#1c222b");
      document.body.style.setProperty("--secondary-text-color", dark ? "#9aa6b5" : "#5a6577");
    }, dark);

  const shots = [
    ["vault", "time-capsule-card", { ...MOCK_CFG, layout: "vault" }],
    ["timeline", "time-capsule-card", { ...MOCK_CFG, layout: "timeline" }],
    ["memories", "time-capsule-card", { ...MOCK_CFG, layout: "memories" }],
    ["mini", "time-capsule-mini-card", { ...MOCK_CFG, layout: "vault" }],
  ];

  for (const [name, tag, config] of shots) {
    for (const dark of [false, true]) {
      await paint(dark);
      await page.evaluate(
        async ({ tag, config, dark, states }) => {
          const el = document.createElement(tag);
          el.setConfig(config);
          const hass = {
            language: "en",
            states,
            themes: { darkMode: dark },
            connection: {
              subscribeMessage: async (changed) => {
                changed({ items: [] });
                return () => {};
              },
            },
          };
          el.hass = hass;
          document.getElementById("root").replaceChildren(el);
          await new Promise((r) => setTimeout(r, 80));
          const freeze = (root) => {
            for (const anim of root.getAnimations()) {
              anim.pause();
              anim.currentTime = 0;
            }
            for (const node of root.querySelectorAll("*")) if (node.shadowRoot) freeze(node.shadowRoot);
          };
          freeze(document);
        },
        { tag, config, dark, states: MOCK_STATES },
      );

      const out = `screenshots/${name}${dark ? "-dark" : ""}.png`;
      const pixels = await page.locator(tag).screenshot({ animations: "disabled" });
      if (!existsSync(out) || !readFileSync(out).equals(pixels)) writeFileSync(out, pixels);
    }
  }
  // What moves in the header: one GIF per animation.
  const gifs = [
    ["waiting", 5000, { ...MOCK_CFG, capsules: MOCK_CFG.capsules.slice(0, 1) }],
    ["ready", 5000, MOCK_CFG],
  ];
  // Wide enough for the whole scene: a narrow card hides its left part.
  await page.setViewportSize({ width: 552, height: 800 });
  for (const [name, period, config] of gifs) {
    for (const dark of [false, true]) {
      await paint(dark);
      await page.evaluate(
        async ({ config, dark, states }) => {
          const el = document.createElement("time-capsule-card");
          el.setConfig(config);
          el.hass = { language: "en", states, themes: { darkMode: dark } };
          document.getElementById("root").replaceChildren(el);
          await new Promise((r) => setTimeout(r, 80));
        },
        { config, dark, states: MOCK_STATES },
      );
      await recordGif(page, "time-capsule-card", `screenshots/${name}${dark ? "-dark" : ""}.gif`, period);
    }
  }
  await page.close();
} finally {
  await browser.close();
}
