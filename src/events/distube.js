const { EmbedBuilder } = require('discord.js');

const COLORS = {
  PLAYING: 0x00ff00,
  QUEUED: 0x0099ff,
  WARNING: 0xffff00,
  ERROR: 0xff0000,
};

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

const disconnectTimers = new Map();

function clearDisconnectTimer(guildId) {
  const timer = disconnectTimers.get(guildId);
  if (timer) {
    clearTimeout(timer);
    disconnectTimers.delete(guildId);
  }
}

function registerEvents(distube) {
  distube.on('debug', (message) => {
    console.log(`[DisTube Debug] ${message}`);
  });

  distube.on('playSong', (queue, song) => {
    clearDisconnectTimer(queue.id);
    console.log(`[Event] playSong: ${song.name}`);
    const embed = new EmbedBuilder()
      .setColor(COLORS.PLAYING)
      .setTitle('Now Playing')
      .setDescription(`[${song.name}](${song.url})`)
      .setThumbnail(song.thumbnail)
      .addFields(
        { name: 'Duration', value: song.formattedDuration, inline: true },
        { name: 'Requested by', value: song.member?.displayName || 'Unknown', inline: true },
      );

    queue.textChannel?.send({ embeds: [embed] }).catch(() => {});
  });

  distube.on('addSong', (queue, song) => {
    const position = queue.songs.length - 1;
    const waitTime = queue.songs
      .slice(0, position)
      .reduce((acc, s) => acc + s.duration, 0) - queue.currentTime;

    const embed = new EmbedBuilder()
      .setColor(COLORS.QUEUED)
      .setTitle('Added to Queue')
      .setDescription(`[${song.name}](${song.url})`)
      .addFields(
        { name: 'Position in queue', value: `${position}`, inline: true },
        { name: 'Estimated wait', value: `~${formatDuration(Math.max(0, Math.floor(waitTime)))}`, inline: true },
      );

    queue.textChannel?.send({ embeds: [embed] }).catch(() => {});
  });

  distube.on('addList', (queue, playlist) => {
    const embed = new EmbedBuilder()
      .setColor(COLORS.QUEUED)
      .setTitle('Added Playlist')
      .setDescription(`**${playlist.name}**`)
      .addFields(
        { name: 'Songs added', value: `${playlist.songs.length}`, inline: true },
      );

    queue.textChannel?.send({ embeds: [embed] }).catch(() => {});
  });

  distube.on('finish', (queue) => {
    const embed = new EmbedBuilder()
      .setColor(COLORS.WARNING)
      .setTitle('Queue Finished')
      .setDescription('No more songs in the queue. Leaving voice channel in 30 seconds.');

    queue.textChannel?.send({ embeds: [embed] }).catch(() => {});

    clearDisconnectTimer(queue.id);
    const timer = setTimeout(() => {
      disconnectTimers.delete(queue.id);
      distube.voices.leave(queue.id);
    }, 30_000);
    disconnectTimers.set(queue.id, timer);
  });

  distube.on('error', (error, queue, song) => {
    console.error('[DisTube Error]', error);
    const embed = new EmbedBuilder()
      .setColor(COLORS.ERROR)
      .setTitle('Error')
      .setDescription(song ? `Error playing **${song.name}**: ${error.message}` : error.message);

    queue.textChannel?.send({ embeds: [embed] }).catch(() => {});
  });

  distube.on('disconnect', (queue) => {
    clearDisconnectTimer(queue.id);
    console.log(`Disconnected from voice in guild ${queue.id}`);
  });
}

module.exports = { registerEvents, COLORS, formatDuration };
