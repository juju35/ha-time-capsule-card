import assert from "node:assert/strict";
import { test } from "node:test";
import { mod } from "./source.mjs";

const { capsuleStatus, normalizeConfig } = mod;

test("computes countdown and ready/opened state", () => {
  const future = capsuleStatus({ id: "c1", title: "2028", sealed_at: "2026-01-01", open_at: "2028-01-01", photos: 10 }, Date.parse("2027-01-01"));
  assert.equal(future.ready, false);
  assert.equal(future.tone, "idle");
  assert.ok(future.days >= 364);

  const ready = capsuleStatus({ id: "c2", title: "2026", sealed_at: "2025-01-01", open_at: "2026-01-01" }, Date.parse("2026-06-01"));
  assert.equal(ready.ready, true);
  assert.equal(ready.tone, "amber");

  const opened = capsuleStatus({ id: "c2" }, Date.parse("2026-06-01"), new Set(["c2"]));
  assert.equal(opened.isOpened, true);
  assert.equal(opened.tone, "ok");
  assert.equal(normalizeConfig({ layout: "bad" }).layout, "vault");
});
