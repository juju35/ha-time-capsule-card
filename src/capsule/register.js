import { pickerDefine } from "../card-picker.js";
import { TimeCapsuleCard } from "./card.js";
import { TimeCapsuleMiniCard } from "./mini.js";
import { TimeCapsuleCardEditor } from "./editor.js";

if (!customElements.get("time-capsule-card-editor")) {
  customElements.define("time-capsule-card-editor", TimeCapsuleCardEditor);
}
pickerDefine("time-capsule-card", TimeCapsuleCard, "Time Capsule", "Seal family photos and messages until a chosen date, with a countdown.");
pickerDefine("time-capsule-mini-card", TimeCapsuleMiniCard, "Time Capsule (Mini)", "Compact time capsule header with expandable countdown.", false);
