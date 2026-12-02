# Claude x Adobe MCP Bridge

Let Claude drive **Adobe Premiere Pro** and **After Effects** for you. You describe what you want in Claude Desktop ("cut the sequence at 12 seconds", "punch in on every other clip inside my In/Out range"), and Claude does it in your open project.

It consists of a small [MCP](https://modelcontextprotocol.io) server (packaged as a Claude Desktop extension) and a panel that runs inside the Adobe apps and executes ExtendScript on Claude's behalf.

> **Status:** works with Premiere Pro. After Effects tools are included but less tested. Expect rough edges and please open an issue if something breaks.

## Repository contents

```
.
├── claude-bridge.mcpb        MCP server, one-click extension for Claude Desktop
├── panel/                    Panel for Premiere Pro + After Effects
├── install-windows.bat       Panel installer (Windows)
├── uninstall-windows.bat
├── install-mac.command       Panel installer (macOS)
├── uninstall-mac.command
├── LICENSE
└── README.md
```

## Requirements

- Premiere Pro and/or After Effects 2020 or newer
- [Claude Desktop](https://claude.ai/download)
- Windows or macOS

## Installation

**1. Install the panel.** Close Premiere / After Effects, then run the installer for your system:

- **Windows:** double-click `install-windows.bat`
- **macOS:** run `install-mac.command`

**2. Install the MCP server.** Double-click `claude-bridge.mcpb`, confirm in Claude Desktop, and restart Claude Desktop.

That's it. Do this once per computer (and once per OS user account).

**macOS note:** if macOS refuses to open `install-mac.command`, click *Done* (not *Move to Trash*), then open *System Settings → Privacy & Security* and click *Open Anyway*. Or run this in Terminal from the repo folder:

```bash
xattr -dr com.apple.quarantine . && bash install-mac.command
```

## Usage

Every time:

1. Start Claude Desktop.
2. Start Premiere Pro / After Effects, open your project, then open **Window → Extensions → Claude Bridge**. The panel should show a green *połączono z MCP* (connected) message.
3. In a Claude Desktop chat, ask Claude what to do, e.g. *"check bridge_status"* to confirm the connection.

Tips:

- Dock the panel and save your workspace so it opens with the app.
- The startup order doesn't matter. The panel retries every 2 seconds until the server is up.
- You can have Premiere and After Effects open at the same time.
- Use Claude Desktop (not the browser version), because only the desktop app can reach the local server.

## Tools

| Tool | What it does |
|---|---|
| `bridge_status` | Which Adobe apps are connected |
| `premiere_get_project_info` | Project name, path, sequences, active sequence |
| `premiere_get_timeline` | All tracks and clips of the active sequence (seconds) |
| `premiere_import_media` | Import files into the project |
| `premiere_add_to_timeline` | Place a project item on a video track (overwrite / insert) |
| `premiere_cut_at` | Razor all tracks at a given time (uses QE DOM) |
| `premiere_remove_clip` | Remove a clip, optionally with ripple |
| `premiere_add_marker` | Add a sequence marker |
| `premiere_export_sequence` | Direct export with an `.epr` preset |
| `premiere_eval` | Run arbitrary ExtendScript in Premiere |
| `ae_get_project_info` | Project file, items, active comp |
| `ae_get_comp` | Layers of a comp |
| `ae_import_footage` | Import files |
| `ae_create_comp` | Create a composition |
| `ae_add_to_comp` | Add a project item as a layer |
| `ae_add_text_layer` | Add a text layer |
| `ae_render` | Add to Render Queue and render (blocks After Effects until done) |
| `ae_eval` | Run arbitrary ExtendScript in After Effects |

After Effects changes are wrapped in an undo group, so one `Ctrl/Cmd+Z` reverts a whole Claude command. Premiere has no equivalent API, so changes made by script are undone step by step.

Anything not covered by a dedicated tool can be done through `premiere_eval` / `ae_eval`.

## Example prompts

- "Show me what's on the timeline of the active sequence."
- "Inside my In/Out range, make every second clip on V1 scale 130%."
- "Add a marker at 01:30 called 'B-roll starts here'."
- "Create a 1920x1080, 30 fps, 10 second comp called 'Lower third' and add a text layer."

## How it works

```
Claude Desktop ⇄ MCP server (stdio) ⇄ WebSocket 127.0.0.1:8765 ⇄ panel in Premiere / After Effects ⇄ ExtendScript
```

The panel detects which app it runs in and connects to the server, which forwards each tool call to the right app. Everything stays on your machine; the server listens on `127.0.0.1` only. `claude-bridge.mcpb` is a regular zip archive, so you can unpack it to read the server code (`server/index.js`).

## Limitations

- The panel uses Adobe's **CEP**, which Adobe has deprecated in favour of UXP. It works in current versions but may stop working in a future one.
- The installers enable `PlayerDebugMode`, which is required for unsigned CEP panels.
- `premiere_cut_at` relies on the undocumented QE DOM and may behave differently between versions.
- Panel UI text is currently in Polish.

## Security

- `premiere_eval` and `ae_eval` execute arbitrary scripts inside your Adobe app, with the app's file access.
- **Back up your project before letting Claude edit it.**

## Uninstall

Run `uninstall-windows.bat` or `uninstall-mac.command`, and remove the extension in Claude Desktop (*Settings → Extensions*).

## License

MIT, see [LICENSE](LICENSE).
