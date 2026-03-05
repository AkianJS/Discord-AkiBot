const { EmbedBuilder } = require('discord.js');
const { COLORS } = require('../events/distube');

module.exports = {
  name: 'pause',
  aliases: [],
  async execute(message, args, distube) {
    const voiceChannel = message.member?.voice?.channel;
    if (!voiceChannel) {
      return message.reply('You must be in a voice channel to use this command.');
    }

    const queue = distube.getQueue(message.guild);
    if (!queue) {
      return message.reply('Nothing is playing right now.');
    }

    if (queue.paused) {
      return message.reply('Music is already paused. Use `!resume` to continue.');
    }

    queue.pause();
    const embed = new EmbedBuilder()
      .setColor(COLORS.WARNING)
      .setDescription('Paused the music. Use `!resume` to continue.');
    message.channel.send({ embeds: [embed] });
  },
};
