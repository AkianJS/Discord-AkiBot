require('dotenv').config();

// Ensure @distube/yt-dlp uses system yt-dlp on non-Windows platforms
if (process.platform !== 'win32') {
  const { execFileSync } = require('child_process');
  try {
    const ytdlpPath = execFileSync('which', ['yt-dlp'], { encoding: 'utf8' }).trim();
    const path = require('path');
    process.env.YTDLP_DIR = process.env.YTDLP_DIR || path.dirname(ytdlpPath);
    process.env.YTDLP_FILENAME = process.env.YTDLP_FILENAME || path.basename(ytdlpPath);
  } catch {
    console.warn('yt-dlp not found in PATH — @distube/yt-dlp will use its bundled binary');
  }
}

const { Client, GatewayIntentBits, Collection } = require('discord.js');
const { DisTube } = require('distube');
const { YouTubePlugin } = require('@distube/youtube');
const { YtDlpPlugin } = require('@distube/yt-dlp');
const { generateDependencyReport } = require('@discordjs/voice');
const fs = require('fs');
const path = require('path');
const { registerEvents } = require('./events/distube');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

console.log(generateDependencyReport());

const distube = new DisTube(client, {
  emitNewSongOnly: true,
  plugins: [new YtDlpPlugin({ update: false })],
});

// Load commands
client.commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));

for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  client.commands.set(command.name, command);
  if (command.aliases) {
    for (const alias of command.aliases) {
      client.commands.set(alias, command);
    }
  }
}

const PREFIX = process.env.PREFIX || '!';

client.on('ready', () => {
  console.log(`AkiBot is online as ${client.user.tag}`);
  client.user.setActivity(`${PREFIX}play | Music`, { type: 2 }); // Type 2 = Listening
});

client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.content.startsWith(PREFIX)) return;

  const args = message.content.slice(PREFIX.length).trim().split(/ +/);
  const commandName = args.shift().toLowerCase();
  const command = client.commands.get(commandName);

  if (!command) return;

  try {
    await command.execute(message, args, distube);
  } catch (error) {
    console.error(`Error executing ${commandName}:`, error);
    message.reply('Something went wrong executing that command.').catch(() => {});
  }
});

registerEvents(distube);

client.login(process.env.DISCORD_TOKEN);
