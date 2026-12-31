import { TimeCapsuleCard } from "./card.js";

export class TimeCapsuleMiniCard extends TimeCapsuleCard {
  constructor() {
    super();
    this.mini = true;
    this.open = false;
  }
}
