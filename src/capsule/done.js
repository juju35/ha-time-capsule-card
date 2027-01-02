// What is ticked off is kept in a to-do list of Home Assistant: an item of the same name, completed.
export class DoneList {
  constructor(changed) {
    this._changed = changed;
    this._items = [];
    this._busy = new Set();
  }

  sync(hass, entity) {
    const conn = hass?.connection;
    if (!entity || typeof conn?.subscribeMessage !== "function") return this.stop();
    if (this._entity === entity && this._conn === conn) return;
    this.stop();
    this._items = [];
    this._entity = entity;
    this._conn = conn;
    const mine = {};
    this._current = mine;
    const received = (msg) => {
      if (this._current !== mine) return;
      this._items = msg?.items ?? [];
      this._changed();
    };
    conn.subscribeMessage(received, { type: "todo/item/subscribe", entity_id: entity }).then(
      (unsubscribe) => {
        if (this._current === mine) this._unsubscribe = unsubscribe;
        else unsubscribe();
      },
      () => {
        // The list is not there yet: asked again at the next change.
        if (this._current === mine) this._entity = null;
      },
    );
  }

  stop() {
    this._items = [];
    this._busy.clear();
    this._current = null;
    this._entity = null;
    this._unsubscribe?.();
    this._unsubscribe = null;
  }

  names() {
    return new Set(this._items.filter((i) => i.status === "completed").map((i) => i.summary));
  }

  async complete(hass, entity, name) {
    // A second click, before the list has answered, would add the item twice.
    if (this._busy.has(name)) return;
    this._busy.add(name);
    const target = { entity_id: entity };
    const open = this._items.find((i) => i.status !== "completed" && i.summary === name);
    try {
      if (!open) await hass.callService("todo", "add_item", { item: name }, target);
      await hass.callService("todo", "update_item", { item: open?.uid ?? name, status: "completed" }, target);
    } catch (_err) {
      // Home Assistant shows the error itself.
      this._busy.delete(name);
    }
    setTimeout(() => this._busy.delete(name), 2000);
  }
}
