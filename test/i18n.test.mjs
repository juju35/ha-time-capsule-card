import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { distCode, mod } from "./source.mjs";

const EXPECTED_LANGS = [
  "en", "fr", "de", "es", "it", "nl", "pt", "pl", "sr", "sr-Latn",
  "ro", "da", "sv", "bg", "ru", "uk", "hu", "sk", "cs", "sl", "lv", "el",
];

const { STRINGS } = mod;

test("all 22 languages exist with identical keys", () => {
  assert.deepEqual(Object.keys(STRINGS).sort(), [...EXPECTED_LANGS].sort());
  const enKeys = Object.keys(STRINGS.en).sort();
  for (const lang of EXPECTED_LANGS) {
    assert.deepEqual(Object.keys(STRINGS[lang]).sort(), enKeys, `mismatch in ${lang}`);
    for (const k of enKeys) assert.ok(STRINGS[lang][k].length > 0, `empty ${lang}.${k}`);
  }
});

test("dist bundle contains English only and 21 split i18n files", () => {
  const distDir = new URL("../dist/", import.meta.url);
  assert.ok(existsSync(distDir));
  const splitFiles = readdirSync(distDir).filter((f) => /^time-capsule-card\.i18n\..+\.js$/.test(f));
  assert.equal(splitFiles.length, 21);
  assert.ok(!distCode.includes("Capsule temporelle"));
  const frFile = readFileSync(new URL("../dist/time-capsule-card.i18n.fr.js", import.meta.url), "utf8");
  assert.ok(frFile.includes("Capsule temporelle"));
});
