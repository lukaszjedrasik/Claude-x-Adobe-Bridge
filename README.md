# Claude x Adobe MCP Bridge

Let Claude drive **Adobe Premiere Pro** and **After Effects** for you. You describe what you want in Claude Desktop ("cut the sequence at 12 seconds", "punch in on every other clip inside my In/Out range"), and Claude does it in your open project.

It is a small [MCP](https://modelcontextprotocol.io) server plus a CEP panel that runs inside the Adobe apps and executes ExtendScript on Claude's behalf.

> **Status:** works with Premiere Pro. After Effects tools are included but less tested. Expect rough edges and please open an issue if something breaks.

## How it works

```
Claude Desktop ⇄ MCP server (Node, stdio) ⇄ WebSocket 127.0.0.1:8765 ⇄ CEP panel in Premiere / After Effects ⇄ ExtendScript
```

- The **panel** ("Claude Bridge") detects which host it runs in (`PPRO` or `AEFT`) and connects to the server. You can have both apps open at once.
- The **server** exposes MCP tools and forwards each call to the right app.
- Everything stays on your machine. The server listens on `127.0.0.1` only.

## Requirements

- Premiere Pro 2020 or newer and/or After Effects 2020 or newer (CEP runtime 9+)
- [Claude Desktop](https://claude.ai/download) (it ships its own Node, so you don't need to install Node to use the packaged extension)
- Windows or macOS

## Repository layout

```
.
├── panel/                    CEP extension (Premiere + After Effects)
│   ├── CSXS/manifest.xml
│   ├── index.html
│   ├── main.js               WebSocket client, runs ExtendScript
│   └── host.jsx              ExtendScript helpers
├── mcpb/                     MCP server, packaged as a Claude Desktop extension
│   ├── manifest.json
│   ├── package.json
│   └── server/index.js
├── install-windows.bat
├── uninstall-windows.bat
├── install-mac.command
├── uninstall-mac.command
└── README.md
```

## Installation

### 1. Install the panel (once per computer / OS user)

Close Premiere and After Effects first.

- **Windows:** double-click `install-windows.bat`
- **macOS:** run `install-mac.command`

The installer sets `PlayerDebugMode` (needed for unsigned CEP extensions) and copies `panel/` to:

- Windows: `%APPDATA%\Adobe\CEP\extensions\com.claude.bridge`
- macOS: `~/Library/Application Support/Adobe/CEP/extensions/com.claude.bridge`

**macOS Gatekeeper:** if macOS refuses to open the script, click *Done* (not *Move to Trash*), then go to *System Settings → Privacy & Security* and click *Open Anyway*. Or run this in Terminal from the repo folder:

```bash
xattr -dr com.apple.quarantine . && bash install-mac.command
```

### 2. Install the MCP server in Claude Desktop

Build the extension (or download `claude-bridge.mcpb` from the Releases page):

```bash
cd mcpb
npm install --omit=dev
zip -r ../claude-bridge.mcpb manifest.json package.json server node_modules
```

Double-click `claude-bridge.mcpb` (or *Settings → Extensions → Install Extension*), confirm, and restart Claude Desktop.

### 3. Connect

1. Start Claude Desktop.
2. Start Premiere Pro / After Effects, open a project, then open **Window → Extensions → Claude Bridge**. The panel should say *połączono z MCP* (connected).
3. In a Claude Desktop chat, ask: *"check bridge_status"*.

Tip: dock the panel and save your workspace so it opens with the app.

The order doesn't matter. The panel retries every 2 seconds until the server is up.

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

## Limitations and notes

- **CEP is deprecated by Adobe** in favour of UXP. It still works in current Premiere and After Effects, but may stop working in a future version.
- **Unsigned extension:** the installers enable `PlayerDebugMode`. Signing the panel as a ZXP would avoid that and is a possible future improvement.
- `premiere_cut_at` relies on the undocumented QE DOM and may behave differently between versions.
- Premiere ExtendScript has no JSON object, so `host.jsx` includes a small serializer.
- Panel UI text is currently in Polish.

## Security

- `premiere_eval` and `ae_eval` execute arbitrary scripts inside your Adobe app, with the app's file access. Only use this with a Claude account and prompts you trust.
- The WebSocket server binds to `127.0.0.1`, so it is not reachable from other machines.
- **Back up your project before letting Claude edit it.**

## Uninstall

Run `uninstall-windows.bat` or `uninstall-mac.command`, and remove the extension in Claude Desktop (*Settings → Extensions*).
