# 120 Hrtz Refresh Rate

![screenshot of plugin](image.png)

Decky Loader plugin that installs or removes expanded refresh rate support for Steam Deck OLED.

It manages the required Gamescope Lua script at `~/.config/gamescope/scripts/displays/valve.steamdeck.oled.expanded.lua`.

## Modes

### Standard 120Hz support
Based on [deck-refresh-rate-expander](https://github.com/xXJSONDeruloXx/deck-refresh-rate-expander).

- SDC (Samsung) panels: up to 96Hz
- BOE panels: up to 120Hz

### 100Hz Home / 120Hz Game
Experimental BOE-focused variant that tries to keep Home/Game Mode UI at 100Hz while still leaving 120Hz available in games.

This relies on current Gamescope behavior and may not survive upstream changes.

## What it does

- **Install**: writes one of the bundled Lua scripts to `~/.config/gamescope/scripts/displays/`
- **Uninstall**: removes the Lua script from that directory

A reboot is required after either action for changes to take effect.

## Development

### Dependencies

- Node.js v16.14+
- pnpm v9

```bash
sudo npm i -g pnpm@9
```

### Build

```bash
pnpm i
pnpm run build
```

### VSCode Tasks

Use the `setup`, `build`, and `deploy` tasks for streamlined development.
