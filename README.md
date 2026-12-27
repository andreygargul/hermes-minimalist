# Hermes Minimalist

A quieter, flatter layout for the [Hermes Agent](https://hermesagent.com) desktop app.

![Hermes Minimalist](docs/overview-dark.png)

Hermes Minimalist strips the redesigned shell down to a calm, editor-like layout:

- **Thin icon rail.** The collapsed main navigation becomes a 44px strip of icons.
- **One flat header band.** A single 60px band runs across the whole window, with the traffic lights centred in it and one hairline under it on every screen, including Agents, Settings, Routines, Market, Library and Inbox. No rounded frames.
- **Compact tabs and controls.** Tabs, the chats toggle, the agent chip and header buttons become small flat pills and icons on the same line as the traffic lights.
- **Flat chat list.** No cards, tinted panels or outlines; selected rows get a soft fill.
- **Compact composer.** A tighter input card. While the agent works, a thin line in your accent colour runs along its edge with a slow amber glare.
- **Status bar under the composer.** In Advanced mode, the open status bar (⌘⇧S) sits centred right under the message box, which moves up one row to make room. The window stays edge to edge.
- **System fonts and regular weights.** SF Pro / SF Mono on macOS, 15px messages with airy line height. A font you pick in Settings → Appearance still wins.
- **One highlight colour.** Your theme's accent is used consistently, including on buttons, badges and chips.

It works with any built-in theme, in light and dark mode, at any zoom level.

| Dark | Light |
|---|---|
| ![Dark](docs/overview-dark.png) | ![Light](docs/overview-light.png) |
| ![Chat list collapsed](docs/chats-collapsed.png) | ![Settings](docs/settings.png) |

## Install

**[Install in Hermes](hermes://plugin/install?repo=andreygargul/hermes-minimalist&enable=1)**: click the link on a Mac with Hermes Desktop installed, review the dialog and confirm.

Or install from the plugin catalog: **Capabilities → Plugins**, search for *hermes-minimalist*.

Or by hand:

```sh
git clone https://github.com/andreygargul/hermes-minimalist.git ~/Projects/hermes-minimalist
ln -s ~/Projects/hermes-minimalist/desktop ~/.hermes/desktop-plugins/hermes-minimalist
```

Then quit and reopen Hermes.

**Turn it off:** ⌘K → **Minimalist layout: on/off**, or disable it in **Capabilities → Plugins**.

## Requirements

- Hermes Desktop **1.0.7 or newer**, on **macOS**. The header band is laid out around the macOS traffic lights; Windows and Linux are untested.
- The **redesigned shell** (the default). The classic shell is left untouched.

## What it does and doesn't do

- **Restyles the app with CSS.** It doesn't add, remove or click any of the app's controls; you keep the app's own buttons, just restyled.
- **A few lines of JavaScript** keep the header band exactly 60 screen pixels at any zoom level and match its colour to your window background (including Glass and light mode), and line the status bar up with the chat pane.
- **No network calls, no file access, no background processes, no data collection.**

## Known limitations

- The styles target the app's internal markup, which isn't a stable plugin API. A Hermes update can break parts of the look until this plugin is updated. If that happens, switch it off with ⌘K → **Minimalist layout: on/off** and open an issue.
- Hermes doesn't yet offer plugins a place to add buttons to the header, so the layout can only restyle what the app already shows. For example, there's no **+** after the tabs; use ⌘T.

## License

[MIT](LICENSE)
