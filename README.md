# ha-time-capsule-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-time-capsule-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-time-capsule-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-time-capsule-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-time-capsule-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-time-capsule-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-time-capsule-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-time-capsule-card)](https://github.com/juju35/ha-time-capsule-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-time-capsule-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-time-capsule-card/main/images/icon.svg" alt="Time Capsule Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-time-capsule-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

Seal family photos and messages until a chosen date, with a countdown to the opening.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-time-capsule-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| Time Capsule | `custom:time-capsule-card` | The illustrated header, then one of three layouts: `vault`, `timeline`, `memories` |
| Time Capsule Mini | `custom:time-capsule-mini-card` | The header alone; a button unfolds the full card |

## Features

- **The note stays hidden** until the capsule is opened
- **Opened in one tap** once the date has come, kept in a to-do list of Home Assistant
- The illustrated header shows the next capsule to open: the time left, an open padlock once it is ready, and its year
- Visual editor for both cards
- Light and dark themes
- 22 languages, those of Home Assistant; English is used for the others
- No external dependency: the scenes and the icons are drawn in SVG

### Time Capsule

- **Vault (`vault`)**: Each capsule with the time left, its photos and its messages.
- **Timeline (`timeline`)**: From the day it was sealed to the day it opens, with the share already elapsed.
- **Memories (`memories`)**: The notes of the opened capsules; the others stay sealed.

### Time Capsule Mini

- The same header, alone, 90 px high
- A detail button that unfolds the full card, and folds it back, as does a click anywhere else

## Supported integrations

| Integration | What the cards read |
|---|---|
| [To-do list](https://www.home-assistant.io/integrations/todo/) (any `todo` entity, such as [Local to-do](https://www.home-assistant.io/integrations/local_todo/)) | The capsules opened: an item of the same name, completed |

## Prerequisites

- Home Assistant 2024.8.0 or newer.
- Nothing else is required: the capsules are written in the options. A to-do list is needed only for the **Open** button.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-time-capsule-card&category=plugin)

Then click **Install** and restart Home Assistant.

Or manually:

1. Go to **Settings → Marketplace → Add from link**
2. Paste `https://github.com/juju35/ha-time-capsule-card`
3. Select **Dashboard** and click **Add**
4. Click **Install** (resource URL: `/local/community/ha-time-capsule-card/time-capsule-card.js`)

### Manual

1. Download `time-capsule-card.js` and the `time-capsule-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-time-capsule-card/releases/latest)
2. Copy them all to `/config/www/`
3. Go to **Settings → Dashboards → ⋮ → Resources** → Add `/local/time-capsule-card.js` as **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

### Visual editor

Both cards have a visual editor. The options marked **YAML only** below are written in the code editor.

### Minimal

```yaml
type: custom:time-capsule-card
```

### Full example

```yaml
type: custom:time-capsule-card
layout: vault
todo_entity: todo.capsules
capsules:
  - title: Summer Trip
    sealed_at: "2026-06-01"
    open_at: "2027-06-01"
    photos: 24
    messages: 6
    note: Lake trip
  - title: Graduation
    sealed_at: "2025-09-01"
    open_at: "2026-09-01"
    photos: 12
    messages: 4
    note: Letters
```

### Options reference

| Option | Card | Default | Description |
|---|---|---|---|
| `title` | both | `Time Capsule` | Title of the card |
| `layout` | both | `vault` | `vault`, `timeline` or `memories` |
| `todo_entity` | both | — | The to-do list that keeps what is opened. Without it, no **Open** button. For duplicate labels, assign a unique `id` to each entry. The card uses it as the to-do item name. Without one, the key depends on the entry’s position. |
| `capsules` | both | — | **YAML only.** The capsules (see below) |
| `illustration` | both | `true` | The illustrated header; `false` for a classic header with a round icon |
| `animations` | both | `true` | A glint runs along the capsule while it waits, and its padlock rattles and shines once it can be opened. `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `illustration_theme` | both | `auto` | `auto` (night with a dark theme, day with a light theme), `day` or `night` |
| `zoom` | mini | `true` | Detail button at the top right: unfolds the full card and back (`false` removes it) |

### Keys of a capsule (`capsules`)

| Key | Default | Description |
|---|---|---|
| `title` | `Time capsule` | Title, also the name of its item in the to-do list |
| `sealed_at` | — | Day it was sealed, `YYYY-MM-DD` |
| `open_at` | — | Day it can be opened, `YYYY-MM-DD` |
| `photos`, `messages` | `0` | How many it holds |
| `note` | — | Shown once opened |
| `author` | — | Shown once opened when there is no note |
| `opened` | `false` | Already opened, whatever the to-do list says |

## Screenshots

### Animations

A glint runs along the capsule while it waits:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-time-capsule-card/main/screenshots/waiting.gif" alt="a glint runs along the capsule while it waits, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-time-capsule-card/main/screenshots/waiting-dark.gif" alt="a glint runs along the capsule while it waits, dark" width="380"> |

The padlock rattles once a capsule can be opened:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-time-capsule-card/main/screenshots/ready.gif" alt="the padlock rattles once a capsule can be opened, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-time-capsule-card/main/screenshots/ready-dark.gif" alt="the padlock rattles once a capsule can be opened, dark" width="380"> |

### Time Capsule

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-time-capsule-card/main/screenshots/vault.png" alt="Time Capsule, vault, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-time-capsule-card/main/screenshots/vault-dark.png" alt="Time Capsule, vault, dark" width="380"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-time-capsule-card/main/screenshots/timeline.png" alt="Time Capsule, timeline, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-time-capsule-card/main/screenshots/timeline-dark.png" alt="Time Capsule, timeline, dark" width="380"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-time-capsule-card/main/screenshots/memories.png" alt="Time Capsule, memories, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-time-capsule-card/main/screenshots/memories-dark.png" alt="Time Capsule, memories, dark" width="380"> |

### Time Capsule Mini

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-time-capsule-card/main/screenshots/mini.png" alt="Time Capsule Mini, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-time-capsule-card/main/screenshots/mini-dark.png" alt="Time Capsule Mini, dark" width="380"> |

## How it works

The card hides the note on the screen, but it is not a safe: whoever can edit the dashboard can read it in the YAML. The countdown is redrawn once a minute, and only while the card is on the screen.

The card is redrawn only when something it shows has changed: the other updates of Home Assistant cost nothing, and the page never scrolls by itself.

## Development

```bash
npm ci
npm run build
npm run check
npm test
```

The screenshots are rendered by the **Screenshots** workflow (`npm run screenshots`): do not commit them by hand.

### Releasing

1. Bump `version` in `package.json` and run `npm install` for `package-lock.json`
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-time-capsule-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`)

## Translations

The cards follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски (Serbian, Cyrillic) | `sr` |
| Srpski (Serbian, Latin) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-time-capsule-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
