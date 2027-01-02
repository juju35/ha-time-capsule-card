import assert from "node:assert/strict";
import { test } from "node:test";
import { DoneList } from "../src/capsule/done.js";

test("removing the configured list clears earlier completions", () => {
  const list = new DoneList(() => {});
  const connection = {
    async subscribeMessage(receive) {
      receive({ items: [{ summary: "A", status: "completed" }] });
      return () => {};
    },
  };
  list.sync({ connection }, "todo.first");
  assert.ok(list.names().has("A"));
  list.sync({ connection }, null);
  assert.equal(list.names().size, 0);
});
