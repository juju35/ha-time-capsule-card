import { TimeCapsuleCard } from "./card.js";

export class TimeCapsuleMiniCard extends TimeCapsuleCard {
  mini = true;

  static getConfigElement() {
    const editor = TimeCapsuleCard.getConfigElement();
    editor.mini = true;
    return editor;
  }

  getGridOptions() {
    return this.open ? { columns: 12, min_columns: 6 } : { columns: 6, min_columns: 6 };
  }
}
