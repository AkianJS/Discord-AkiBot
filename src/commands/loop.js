const { EmbedBuilder } = require('discord.js');
const { COLORS } = require('../events/distube');

const MODES = ['Off', 'Song', 'Queue'];

module.exports = {
  name: 'loop',
  aliases: ['repeat'],
  async execute(message, args, distube) {
    const voiceChannel = message.member?.voice?.channel;
    if (!voiceChannel) {
      return message.reply('You must be in a voice channel to use this command.');
    }

    const queue = distube.getQueue(message.guild);
    if (!queue) {
      return message.reply('Nothing is playing right now.');
    }

    // Cycle: Off(0) -> Song(1) -> Queue(2) -> Off(0)
    const nextMode = (queue.repeatMode + 1) % 3;
    queue.setRepeatMode(nextMode);

    const embed = new EmbedBuilder()
      .setColor(COLORS.WARNING)
      .setDescription(`Loop mode: **${MODES[nextMode]}**`);
    message.channel.send({ embeds: [embed] });
  },
};
