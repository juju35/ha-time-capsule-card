import { pickerDefine } from "../card-picker.js";
import { TimeCapsuleCard } from "./card.js";
import { TimeCapsuleCardEditor } from "./editor.js";
import { TimeCapsuleMiniCard } from "./mini.js";

const TIME_CAPSULE_CARD_VERSION = "__VERSION__";

pickerDefine("time-capsule-card-editor", TimeCapsuleCardEditor);
for (const [type, Card] of [
  ["time-capsule-card", TimeCapsuleCard],
  ["time-capsule-mini-card", TimeCapsuleMiniCard],
]) {
  pickerDefine(type, Card);
  (window.customCards ??= []).push({
    type,
    version: TIME_CAPSULE_CARD_VERSION,
    name: type === "time-capsule-card" ? "Time Capsule" : "Time Capsule Mini",
    preview: true,
    description: "Seal family photos and messages until a chosen date, with a countdown",
    documentationURL: "https://github.com/juju35/ha-time-capsule-card",
  });
}

console.info(`%c HA-TIME-CAPSULE-CARD %c v${TIME_CAPSULE_CARD_VERSION} `, "background:#b45309;color:#fff;font-weight:700", "");
