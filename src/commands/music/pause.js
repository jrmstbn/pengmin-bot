/**
 * src/commands/music/pause.js — Pause Command
 *
 * Pauses the current song playback.
 */

const { SlashCommandSubcommandBuilder } = require("discord.js");
const musicManager = require("../../music/musicManager");
const { createErrorEmbed, createInfoEmbed } = require("../../music/musicUtils");

module.exports = {
  data: new SlashCommandSubcommandBuilder()
    .setName("pause")
    .setDescription("Pause the current song."),

  async execute(interaction) {
    const guildId = interaction.guildId;
    const state = musicManager.getState(guildId);

    if (!state.currentTrack) {
      return interaction.reply({
        embeds: [createErrorEmbed("No song is currently playing.")],
        flags: 64,
      });
    }

    if (state.isPaused) {
      return interaction.reply({
        embeds: [createErrorEmbed("The song is already paused.")],
        flags: 64,
      });
    }

    const paused = musicManager.pause(guildId);

    if (paused) {
      return interaction.reply({
        embeds: [createInfoEmbed("⏸️ Paused", `**${state.currentTrack.title}** is now paused.`)],
      });
    }

    return interaction.reply({
      embeds: [createErrorEmbed("Failed to pause the song.")],
      flags: 64,
    });
  },
};
