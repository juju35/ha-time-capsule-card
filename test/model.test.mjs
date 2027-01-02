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

test("a short capsule reaches 100 percent when ready", () => {
  const cap = { sealed_at: "2027-01-02T10:00Z", open_at: "2027-01-02T16:00Z" };
  assert.equal(capsuleStatus(cap, Date.parse(cap.open_at)).elapsedPct, 100);
});

test("matching labels keep separate to-do entries", () => {
  const rows = ["a", "b"].map((key) => ({ id: key, title: "Same" }));
  const done = new Set(["a"]);
  const result = mod.capsuleList(rows, Date.now(), done);
  assert.deepEqual(result.map((row) => row.todoKey), ["a", "b"]);
  assert.deepEqual(result.map((row) => row.isOpened), [true, false]);
});

test("an unavailable to-do list cannot receive a completion", () => {
  const card = Object.create(mod.TimeCapsuleCard.prototype);
  card._config = { todo_entity: "todo.home" };
  const list = { state: "unavailable" };
  card._hass = { states: { "todo.home": list } };
  assert.equal(card._canTick, false);
  list.state = "0";
  assert.equal(card._canTick, true);
});

test("what was ticked off by a title now shared stays so for the first one", () => {
  const rows = ["a", "b"].map((key) => ({ id: key, title: "Same" }));
  assert.deepEqual(mod.capsuleList(rows, Date.now(), new Set(["Same"])).map((row) => row.isOpened), [true, false]);
});
