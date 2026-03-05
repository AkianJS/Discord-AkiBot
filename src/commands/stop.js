const { EmbedBuilder } = require('discord.js');
const { COLORS } = require('../events/distube');

module.exports = {
  name: 'stop',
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

    await queue.stop();
    const embed = new EmbedBuilder()
      .setColor(COLORS.ERROR)
      .setDescription('Stopped playback and cleared the queue.');
    message.channel.send({ embeds: [embed] });
  },
};
