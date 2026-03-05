const { execFile } = require('child_process');
const path = require('path');

const YT_DLP_BIN = path.join(__dirname, '..', '..', 'node_modules', '@distube', 'yt-dlp', 'bin', 'yt-dlp.exe');

function resolveToURL(query) {
  return new Promise((resolve, reject) => {
    execFile(YT_DLP_BIN, ['--get-id', '--no-playlist', '--no-warnings', `ytsearch1:${query}`], { timeout: 10_000 }, (err, stdout) => {
      if (err) return reject(err);
      const id = stdout.trim();
      if (!id) return reject(new Error('No results found.'));
      resolve(`https://www.youtube.com/watch?v=${id}`);
    });
  });
}

function isURL(str) {
  try { new URL(str); return true; } catch { return false; }
}

module.exports = {
  name: 'play',
  aliases: ['p'],
  async execute(message, args, distube) {
    const voiceChannel = message.member?.voice?.channel;
    if (!voiceChannel) {
      return message.reply('Debes estar en un canal de voz para usar este comando.');
    }

    let query = args.join(' ');
    if (!query) {
      return message.reply('Uso: `!play <URL de YouTube o búsqueda>`');
    }

    try {
      const existingQueue = distube.getQueue(message.guild);
      console.log(`[Play] Playing: "${query}" | queue exists: ${!!existingQueue}`);

      await message.react('🔍').catch(() => {});

      if (!isURL(query)) {
        console.log(`[Play] Resolving search: "${query}"`);
        query = await resolveToURL(query);
        console.log(`[Play] Resolved to: ${query}`);
      }

      await distube.play(voiceChannel, query, {
        message,
        textChannel: message.channel,
        member: message.member,
      });

      console.log('[Play] distube.play() resolved successfully');
    } catch (err) {
      console.error('[Play] error:', err);
      message.reply(`Error: ${err.message}`).catch(() => {});
    }
  },
};
