const { EmbedBuilder } = require('discord.js');
const { COLORS } = require('../events/distube');

module.exports = {
  name: 'shuffle',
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

    if (queue.songs.length < 3) {
      return message.reply('Need at least 3 songs in the queue to shuffle.');
    }

    await queue.shuffle();
    const embed = new EmbedBuilder()
      .setColor(COLORS.QUEUED)
      .setDescription(`Shuffled ${queue.songs.length - 1} songs in the queue.`);
    message.channel.send({ embeds: [embed] });
  },
};
