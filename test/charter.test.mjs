import assert from "node:assert/strict";
import { test } from "node:test";
import * as csstree from "css-tree";
import { distCode, mod } from "./source.mjs";

const { TC_CSS, capsuleScene } = mod;

test("all CSS rules parse cleanly with css-tree", () => {
  const errors = [];
  csstree.parse(TC_CSS, { onParseError: (err) => errors.push(err.message) });
  assert.deepEqual(errors, []);
});

test("charter: no filled buttons, 10 px tiles, 90 px banner, 40 px badge", () => {
  const ast = csstree.parse(TC_CSS);
  let buttonTransparent = false;
  let hoverTintOk = false;
  let tileRadiusOk = false;
  let bannerHeightOk = false;
  let badgeSizeOk = false;

  csstree.walk(ast, {
    visit: "Rule",
    enter(node) {
      const sel = csstree.generate(node.prelude);
      const block = csstree.generate(node.block);
      if (sel === "button" && block.includes("background:transparent")) buttonTransparent = true;
      if (sel === "button:hover" && block.includes("8%")) hoverTintOk = true;
      if (sel === ".tile" && block.includes("border-radius:10px")) tileRadiusOk = true;
      if (sel === ".banner" && block.includes("height:90px")) bannerHeightOk = true;
      if (sel === ".badge" && block.includes("width:40px") && block.includes("height:40px")) badgeSizeOk = true;
    },
  });

  assert.ok(buttonTransparent && hoverTintOk && tileRadiusOk && bannerHeightOk && badgeSizeOk);
});

test("the scene is drawn by day and by night, without round halos, and with ids of its own", () => {
  for (const night of [false, true]) {
    const svg = capsuleScene({ night, uid: "t1", ...{ left: "149d", ready: false, year: "2027" } });
    assert.ok(svg.includes('viewBox="0 0 520 90"'));
    assert.ok(!svg.includes("radialGradient"));
    assert.ok(!/undefined|NaN|@/.test(svg));
    assert.ok(svg.includes('id="t1-sky"') || svg.includes('id="t1sky"'));
    assert.ok(!capsuleScene({ night, uid: "t2", ...{ left: "149d", ready: false, year: "2027" } }).includes('"t1'));
  }
});

test("the scene follows what the card knows", () => {
  const scene = (state) => capsuleScene({ night: false, uid: "t1", left: "149d", ready: false, year: "2027", ...state });
  assert.ok(scene().includes(">149d</text>") && scene().includes(">2027</text>"));
  assert.ok(!scene({ ready: true }).includes(">149d</text>"));
  assert.ok(!scene({ left: "", year: "" }).includes("<text"));
});

test("the ground bar keeps one plain colour: the veil behind the title stops above it", () => {
  const veil = mod.TC_CSS.match(/\.banner \.scrim \{([^}]*)\}/)[1];
  assert.match(veil, /inset: 0 0 8px;/);
});

test("the scene is never enlarged: on a wide card, its background goes on to the left", () => {
  assert.match(mod.TC_CSS, /\.banner \.scene \{[^}]*width: max\(100%, 520px\)/);
  assert.equal(distCode.includes("xMaxYMax slice"), false);
});

test("a glint while the capsule waits, a rattling padlock once it is ready", () => {
  const scene = (state) => capsuleScene({ night: false, uid: "t1", ...state });
  const waiting = scene({ left: "149d", ready: false, year: "2027" });
  const ready = scene({ left: "", ready: true, year: "2027" });
  assert.ok(waiting.includes('class="glint"') && !waiting.includes('class="lock"'));
  assert.ok(ready.includes('class="lock"') && !ready.includes('class="glint"'));
});
