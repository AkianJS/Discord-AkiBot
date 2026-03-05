const { EmbedBuilder } = require('discord.js');
const { COLORS } = require('../events/distube');

function progressBar(current, total, length = 20) {
  const progress = Math.round((current / total) * length);
  const bar = '▓'.repeat(progress) + '░'.repeat(length - progress);
  return bar;
}

module.exports = {
  name: 'nowplaying',
  aliases: ['np'],
  async execute(message, args, distube) {
    const queue = distube.getQueue(message.guild);
    if (!queue || !queue.songs[0]) {
      return message.reply('Nothing is playing right now.');
    }

    const song = queue.songs[0];
    const currentTime = queue.currentTime;
    const bar = progressBar(currentTime, song.duration);

    const currentMins = Math.floor(currentTime / 60);
    const currentSecs = Math.floor(currentTime % 60);
    const elapsed = `${currentMins}:${currentSecs.toString().padStart(2, '0')}`;

    const embed = new EmbedBuilder()
      .setColor(COLORS.PLAYING)
      .setTitle('Now Playing')
      .setDescription(`[${song.name}](${song.url})`)
      .setThumbnail(song.thumbnail)
      .addFields(
        { name: 'Progress', value: `\`${bar}\`\n\`${elapsed} / ${song.formattedDuration}\`` },
        { name: 'Requested by', value: song.member?.displayName || 'Unknown', inline: true },
        { name: 'Status', value: queue.paused ? 'Paused' : 'Playing', inline: true },
      );

    const repeatModes = ['Off', 'Song', 'Queue'];
    embed.addFields({ name: 'Loop', value: repeatModes[queue.repeatMode], inline: true });

    message.channel.send({ embeds: [embed] });
  },
};
