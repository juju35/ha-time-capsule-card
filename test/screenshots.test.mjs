import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

test("no orphan captures", () => {
  const readme = readFileSync("README.md", "utf8");
  for (const file of existsSync("screenshots") ? readdirSync("screenshots") : []) {
    assert.ok(readme.includes(`screenshots/${file}`), file);
  }
});
