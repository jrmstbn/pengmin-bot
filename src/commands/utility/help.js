/**
 * commands/utility/help.js
 * Lists every registered slash command from the client collection,
 * grouped by category (Music, Games, AI & Persona, Utility).
 * Grouped commands (/music, /games) expand into their subcommands;
 * flat commands that carry subcommands (/persona, /memory, /proactive)
 * list them inline.
 */
const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const CATEGORY_ORDER = ["Music", "Games", "AI & Persona", "Utility"];
const AI_PERSONA_COMMANDS = new Set(["persona", "memory", "proactive"]);
/** Resolves the display category for a registered command object. */
function categoryLabel(command) {
  if (command.category === "music") return "Music";
  if (command.category === "fun") return "Games";
  return AI_PERSONA_COMMANDS.has(command.data.name) ? "AI & Persona" : "Utility";
}
/** Subcommand descriptors (type 1 options) from a command's JSON payload. */
function jsonSubcommands(json) {
  return (json.options ?? []).filter((opt) => opt.type === 1);
}
/** Splits lines into embed field value chunks within Discord's 1024-char cap. */
function chunkLines(lines) {
  const chunks = [];
  let current = [];
  let length = 0;
  for (const line of lines) {
    if (length + line.length + 1 > 1000 && current.length) {
      chunks.push(current.join("\n"));
      current = [];
      length = 0;
    }
    current.push(line);
    length += line.length + 1;
  }
  if (current.length) chunks.push(current.join("\n"));
  return chunks;
}
module.exports = {
  data: new SlashCommandBuilder()
    .setName("help")
    .setDescription("Display available Protocol Network directives."),
  async execute(interaction, client) {
    const commands = [...client.commands.values()];
    const byCategory = new Map(CATEGORY_ORDER.map((label) => [label, []]));
    for (const cmd of commands) {
      const label = categoryLabel(cmd);
      if (byCategory.has(label)) byCategory.get(label).push(cmd);
    }
    const embed = new EmbedBuilder()
      .setColor(0x2b2d31)
      .setTitle("Protocol Network - Command Registry")
      .setDescription(
        "Interact with the Endministrator by **@mentioning** me in any channel.\n" +
          "Slash commands are available for direct system access. " +
          "Grouped directives expand into subcommands.\n\u200b"
      )
      .setFooter({ text: 'Classification: PUBLIC // "Knowledge is control."' });
    for (const label of CATEGORY_ORDER) {
      const cmds = byCategory.get(label);
      if (!cmds.length) continue;
      const lines = [];
      for (const cmd of cmds) {
        const json = cmd.data.toJSON();
        const subs = cmd.subcommands?.length
          ? cmd.subcommands.map((s) => ({ name: s.name, description: s.description }))
          : jsonSubcommands(json).map((opt) => ({ name: opt.name, description: opt.description }));
        lines.push(`**/${json.name}** - ${json.description || "No description."}`);
        for (const sub of subs) {
          lines.push(`\u2022 \`${sub.name}\` - ${sub.description || "No description."}`);
        }
      }
      const chunks = chunkLines(lines);
      chunks.forEach((chunk, i) => {
        embed.addFields({ name: i === 0 ? label : `${label} (cont.)`, value: chunk });
      });
    }
    if (!commands.length) {
      embed.setDescription("`*No directives registered.*`");
    }
    await interaction.reply({ embeds: [embed], flags: 64 });
  },
};
