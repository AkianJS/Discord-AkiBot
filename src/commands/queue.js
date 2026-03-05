const { EmbedBuilder } = require('discord.js');
const { COLORS } = require('../events/distube');

module.exports = {
  name: 'queue',
  aliases: ['q'],
  async execute(message, args, distube) {
    const queue = distube.getQueue(message.guild);
    if (!queue || queue.songs.length === 0) {
      return message.reply('The queue is empty.');
    }

    const current = queue.songs[0];
    const upcoming = queue.songs.slice(1, 11);

    let description = `**Now Playing:** [${current.name}](${current.url}) \`${current.formattedDuration}\`\n`;

    if (upcoming.length > 0) {
      description += '\n**Up Next:**\n';
      description += upcoming
        .map((song, i) => `\`${i + 1}.\` [${song.name}](${song.url}) \`${song.formattedDuration}\``)
        .join('\n');
    }

    if (queue.songs.length > 11) {
      description += `\n\n...and ${queue.songs.length - 11} more song(s)`;
    }

    const totalDuration = queue.songs.reduce((acc, s) => acc + s.duration, 0);
    const mins = Math.floor(totalDuration / 60);
    const secs = totalDuration % 60;

    const embed = new EmbedBuilder()
      .setColor(COLORS.QUEUED)
      .setTitle('Music Queue')
      .setDescription(description)
      .setFooter({ text: `${queue.songs.length} song(s) | Total: ${mins}:${secs.toString().padStart(2, '0')}` });

    message.channel.send({ embeds: [embed] });
  },
};
