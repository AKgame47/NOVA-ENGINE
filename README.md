# Nova Engine

**The first source release contains Nova AI Bridge 0.2.0 (experimental).** The core engine, Native 4 editor, Asset Studio, Blender integration and platform export templates have not been published in this repository. A checkout cannot build a complete Nova Engine distribution.

## Linux release status

The Native 4 installer has not been attached to a GitHub Release. [Release preparation](release/native4/) includes the installation notes and the recorded installer checksum.

## Nova AI Bridge

[bridge/nova.cjs](bridge/nova.cjs) is the source distribution for the local MCP adapter. It includes the GDScript editor plugin, the Python WebSocket client, command-line tools and protocol tests. The target is Nova 0.7 Native 4 on Linux with the Godot 4.7.2 editor API.

The bridge defines 20 tools for scene inspection, editor capture, performance measurements, task tracking and controlled edits. The live editor integration still requires testing. Passing the local tests only checks the protocol fixtures and installer behavior.

### Inspect and test

Use Node.js 22.15 or newer. The Node.js adapter uses built-in modules.

```sh
cd bridge
node nova.cjs test
node test-installer.cjs
node nova.cjs schema
node nova.cjs guide
```

### Try the editor plugin

1. Make a disposable copy of a trusted Nova project. Close its editor.
2. Run `node nova.cjs install /absolute/path/to/project-copy` from the bridge directory. The installer refuses to overwrite an existing `addons/nova_bridge` directory.
3. Open the copy in Nova and enable **Nova AI Bridge** under **Project Settings → Plugins**. Open a saved 3D scene and its viewport.
4. Open the **Nova AI** bottom panel. Start the local listener, choose **Observe** and issue a single-use ticket.
5. Set `NOVA_TICKET` in the trusted client process environment. Run `node nova.cjs probe fresh-image.png` with a new output path. Inspect the image and measurements before enabling edits. Use a fresh ticket for each connection.

The MCP client command is `node /absolute/path/to/nova.cjs mcp` over standard input and output. To extract the Python client, run `node nova.cjs sdk > nova.py` from `bridge/` after checking that `nova.py` does not already exist. It requires Python 3.10+ and websockets 15.

### Security and limitations

Keep the bridge on loopback. Never publish tickets, signing keys, exported secrets or local project logs. The editor can execute project code with the current user's privileges. Edit sessions can trigger script setters. Checkpoints reference external assets and cannot replace a project backup. Human approval is required for save, removal and play controls. Disable the plugin before removing its folder.

### License

The AI Bridge source is distributed under the [MIT License](bridge/LICENSE). This license covers the bridge only. Godot, Blender and any other upstream components retain their own licenses.
