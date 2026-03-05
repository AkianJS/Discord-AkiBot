# AkiBot - Discord Music Bot

A self-hosted Discord music bot that plays YouTube audio in voice channels using prefix commands.

## Features

- Play music from YouTube (URLs and search queries)
- Queue system with reorder, shuffle, and loop
- Full playback controls: pause, resume, skip, stop
- Rich Discord embeds for now playing, queue display, and notifications
- Playlist support

## Commands

| Command | Alias | Description |
|---------|-------|-------------|
| `!play <URL or query>` | `!p` | Play a song or add it to the queue |
| `!next` | `!n`, `!skip` | Skip to the next song |
| `!stop` | — | Stop playback, clear queue, disconnect |
| `!pause` | — | Pause the current song |
| `!resume` | — | Resume a paused song |
| `!queue` | `!q` | Display the current queue |
| `!nowplaying` | `!np` | Show the currently playing song |
| `!shuffle` | — | Shuffle the queue |
| `!loop` | `!repeat` | Cycle loop mode: Off → Song → Queue |

## Requirements

- **Node.js** 18 or later
- **FFmpeg** installed and available in PATH
- A **Discord Bot Token** from the [Discord Developer Portal](https://discord.com/developers/applications)

## Setup from Scratch

### 1. Install Node.js

**Windows / macOS**: Download from https://nodejs.org (LTS version)

**Ubuntu/Debian (VPS)**:
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs
```

### 2. Install FFmpeg

**Windows**: Download from https://ffmpeg.org/download.html and add to PATH

**Ubuntu/Debian (VPS)**:
```bash
apt install -y ffmpeg
```

**macOS**:
```bash
brew install ffmpeg
```

### 3. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/Discord-AkiBot.git
cd Discord-AkiBot
```

### 4. Install dependencies

```bash
npm install
```

This will also apply all required patches automatically.

### 5. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and fill in your bot token:

```
DISCORD_TOKEN=your_bot_token_here
PREFIX=!
```

**How to get your bot token:**
1. Go to https://discord.com/developers/applications
2. Select your application → **Bot** tab
3. Click **Reset Token** and copy it

**Required bot permissions** when inviting to your server:
- Send Messages, Embed Links
- Connect, Speak (voice)

**Required privileged intent** (enable in Developer Portal → Bot):
- Message Content Intent

### 6. Run the bot

```bash
npm start
```

## Running on a VPS (with PM2)

Keep the bot running 24/7 using [PM2](https://pm2.keymetrics.io/):

```bash
npm install -g pm2
pm2 start src/index.js --name akibot
pm2 startup   # auto-start on reboot
pm2 save
```

Useful PM2 commands:
```bash
pm2 logs akibot      # view logs
pm2 restart akibot   # restart the bot
pm2 stop akibot      # stop the bot
```

## Project Structure

```
src/
├── index.js          # Entry point: Discord client, DisTube setup, command loader
├── commands/         # One file per command
│   ├── play.js
│   ├── next.js
│   ├── stop.js
│   ├── pause.js
│   ├── resume.js
│   ├── queue.js
│   ├── nowplaying.js
│   ├── shuffle.js
│   └── loop.js
└── events/
    └── distube.js    # DisTube event handlers
patches/              # Persistent patches applied after npm install
```

## Tech Stack

- [discord.js v14](https://discord.js.org/)
- [DisTube v5](https://distube.js.org/)
- [@discordjs/voice](https://github.com/discordjs/discord.js/tree/main/packages/voice)
- [@distube/yt-dlp](https://github.com/distubejs/yt-dlp) — YouTube extraction via yt-dlp
- [FFmpeg](https://ffmpeg.org/) — Audio encoding
