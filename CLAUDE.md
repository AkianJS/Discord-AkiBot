# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Run the bot
npm start

# Install dependencies (applies patches automatically via postinstall)
npm install
```

## Architecture

**Entry point**: `src/index.js` — creates the Discord client, initializes DisTube with `YtDlpPlugin`, loads all commands from `src/commands/`, registers message prefix handler, and calls `registerEvents(distube)`.

**Command pattern**: Each file in `src/commands/` exports `{ name, aliases?, execute(message, args, distube) }`. Commands are loaded dynamically and stored in `client.commands` (a `Collection`). Both name and aliases are keyed into the same collection.

**Events**: `src/events/distube.js` exports `registerEvents(distube)` which wires up all DisTube events (`playSong`, `addSong`, `addList`, `finish`, `error`, `disconnect`) and sends Discord embeds to `queue.textChannel`. Also exports `COLORS` and `formatDuration` used by command files.

**DisTube state**: All per-guild queue state is managed internally by DisTube. Access via `distube.getQueue(message.guild)`.

## Critical: @distube/yt-dlp Patch

The `@distube/yt-dlp` package has a bug where stderr output is concatenated with stdout, breaking `JSON.parse`. A `patch-package` patch at `patches/@distube+yt-dlp+2.0.1.patch` fixes this and is applied automatically on `npm install`. The patch also:
- Replaces deprecated `--no-call-home` with `--flat-playlist` in the `resolve()` method
- Adds `--no-playlist` in the `getStreamInfo()` method
- Fixes `YtDlpSong` constructor to handle missing fields from flat-playlist entries

**Never run `npm install` without verifying the patch still applies correctly** — if `@distube/yt-dlp` is upgraded, the patch file must be regenerated.

## Environment

Requires a `.env` file:
```
DISCORD_TOKEN=<bot token>
PREFIX=!
```

## External Dependencies (must be installed on host)

- **FFmpeg** — must be in PATH
- **yt-dlp** — must be in PATH (used by `@distube/yt-dlp` plugin)

## YouTube Plugin Choice

The bot uses `YtDlpPlugin` (NOT `YouTubePlugin`). The `@distube/youtube` package is installed but not used — `ytdl-core` produces "no playable formats" errors. `YtDlpPlugin` is initialized with `{ update: false }` to prevent auto-update attempts.

## DisTube Configuration

```js
new DisTube(client, {
  emitNewSongOnly: true,
  plugins: [new YtDlpPlugin({ update: false })],
})
```

`emitNewSongOnly: true` means `playSong` fires only for new songs, not on resume/rewind.
