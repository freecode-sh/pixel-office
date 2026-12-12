# Pixel Office

A local Claude Code session viewer with a four-seat pixel studio. Open index.html directly in a modern browser. There is no install step, build command, network service or API key.

## Try a replay

1. Select **Import JSONL** and choose example.jsonl, or select one to four saved Claude Code session logs up to 10 MiB each.
2. Scrub through the tool calls. Step 2 means the second call in each session. Shorter sessions stay on their last call. Pauses between calls are fixed at two seconds.
3. Select a teammate to inspect nearby tool calls and their final recorded results. The example ends with a failed command.
4. Choose **Close logs** to go back to the editable sample team. Select **Rearrange**, then two desks or cards, to swap seats.

The starter reads assistant tool_use blocks and matches user tool_result blocks by ID in file order. It skips invalid lines, text and unsupported event types. Meters show position in each recording. This is a replay viewer with no live file watcher or agent controls.

## Privacy

Selected logs are parsed in this tab and never uploaded or written to storage by the app. Only tool names, file basenames and result states are shown. Those names can be sensitive. Use the included synthetic example for public demos. Names, seating and sample tasks are saved in browser local storage.

## First edits

- Open a teammate card to change the sample tasks or name.
- Change the sample colors in app.js or redraw a character in room.js. One sprite character equals one pixel.
- To support another log format, adapt readSession in pixel-agents.js. Return an events array of status and result strings, plus a skipped line count.

## Upstream and license

This is an independent browser adaptation of parts of [Pixel Agents](https://github.com/pixel-agents-hq/pixel-agents/tree/4dd14d612fd37d89ffbbc977959f572395c4eec8) by Pablo De Lucca. See LICENSE.pixel-agents for the upstream MIT notice. Retain both license files when redistributing.

- pixel-agents.js adapts the blink timing from webview-ui/src/office/engine/blink.ts and webview-ui/src/constants.ts.
- Its tool labels and transcript reader adapt server/src/providers/hook/claude/claude.ts and server/src/transcriptParser.ts for local replays. Browser code strips shell arguments and message text and drops extension-specific timers and agent control.
- The canvas room and sprites are original. No upstream sprite packs, VS Code host, brand assets or extension binaries are included.

Suggested gallery tags are AI agents and Developer tools.
