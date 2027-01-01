import { mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { bundle } from "./bundle.mjs";
import { splitDist } from "./i18n-split.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const pkg = JSON.parse(readFileSync(`${root}package.json`, "utf8"));

const out = `/*! ha-time-capsule-card v${pkg.version} — https://github.com/juju35/ha-time-capsule-card */\n${bundle("src/index.js").replace("__VERSION__", pkg.version)}`;

mkdirSync(`${root}dist`, { recursive: true });
writeFileSync(`${root}dist/time-capsule-card.js`, out);
console.log(`Built dist/time-capsule-card.js (${(out.length / 1024).toFixed(1)} KB)`);

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  splitDist(`${root}dist`, "time-capsule-card.js", { version: pkg.version });
}
