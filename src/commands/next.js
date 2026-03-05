const { EmbedBuilder } = require('discord.js');
const { COLORS } = require('../events/distube');

module.exports = {
  name: 'next',
  aliases: ['n', 'skip'],
  async execute(message, args, distube) {
    const voiceChannel = message.member?.voice?.channel;
    if (!voiceChannel) {
      return message.reply('You must be in a voice channel to use this command.');
    }

    const queue = distube.getQueue(message.guild);
    if (!queue) {
      return message.reply('Nothing is playing right now.');
    }

    const skipped = queue.songs[0];

    if (queue.songs.length <= 1) {
      await queue.stop();
      const embed = new EmbedBuilder()
        .setColor(COLORS.WARNING)
        .setDescription(`Skipped **${skipped.name}**. No more songs in queue.`);
      return message.channel.send({ embeds: [embed] });
    }

    await queue.skip();
    const embed = new EmbedBuilder()
      .setColor(COLORS.WARNING)
      .setDescription(`Skipped **${skipped.name}**`);
    message.channel.send({ embeds: [embed] });
  },
};
