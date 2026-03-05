module.exports = {
  name: 'play',
  aliases: ['p'],
  async execute(message, args, distube) {
    const voiceChannel = message.member?.voice?.channel;
    if (!voiceChannel) {
      return message.reply('Debes estar en un canal de voz para usar este comando.');
    }

    const query = args.join(' ');
    if (!query) {
      return message.reply('Uso: `!play <URL de YouTube o búsqueda>`');
    }

    try {
      const existingQueue = distube.getQueue(message.guild);
      console.log(`[Play] Playing: "${query}" | queue exists: ${!!existingQueue}`);

      await message.react('🔍').catch(() => {});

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
