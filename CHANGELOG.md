# Changelog

## 1.1.1 - 2027-01-02

### Fixes
- Two capsules of the same title are opened one by one. Give each its own `id`
- No button while the to-do list does not answer, and removing the list clears what it had opened
- A capsule sealed for less than a day fills its bar to the end

## 1.1.0 - 2027-01-01

### Features
- **The header moves**: a glint runs along the capsule while it waits, and its padlock rattles and shines once it can be opened.
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for the full card and the mini card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

## 1.0.0 - 2026-12-31

### Features
- **Time Capsule card (`custom:time-capsule-card`)** with three layouts: vault (`vault`), timeline (`timeline`), memories (`memories`).
- **Time Capsule Mini card (`custom:time-capsule-mini-card`)**: the illustrated header alone, and a button that unfolds the full card; a click anywhere else folds it back.
- **The note stays hidden** until the capsule is opened.
- **Opened in one tap** once the date has come, kept in a to-do list of Home Assistant.
- The illustrated header shows the next capsule to open: the time left, an open padlock once it is ready, and its year.
- **Visual editor** for both cards, light and dark themes, 22 languages.
