/**
 * src/handlers/commandHandler.js - Dynamic Command Loader
 *
 * Recursively scans the commands/ directory tree and registers every
 * file that exports a valid command object. No imports needed in bot.js.
 *
 * Folder -> command mapping:
 *   src/commands/music/**  -> subcommands of the grouped /music command
 *   src/commands/fun/**    -> subcommands of the grouped /games command
 *   src/commands/utility/** (and any other folder) -> flat top-level commands
 *
 * Command contract: each command file must export:
 *   {
 *     data: SlashCommandBuilder | SlashCommandSubcommandBuilder,
 *     execute(interaction, client)  // async handler
 *   }
 *
 * Files inside a grouped folder must build their `data` with
 * SlashCommandSubcommandBuilder (name + description + options); the loader
 * merges them into the parent builder and dispatches execution by
 * interaction.options.getSubcommand() to that file's execute().
 *
 * Shared infrastructure files (e.g. fun/gameUtils.js) that export neither
 * `data` nor `execute` are skipped silently.
 *
 * To add a new command or subcommand: drop a new .js file in the right
 * subfolder. Nothing else needs to change.
 */
const fs = require("fs");
const path = require("path");
const { SlashCommandBuilder, SlashCommandSubcommandBuilder, Collection } = require("discord.js");
const logger = require("../utils/logger");
/**
 * Folder name (directly under src/commands/) -> grouped top-level command.
 * Files in these folders register as subcommands of the named command.
 */
const GROUPED_CATEGORIES = {
  music: { name: "music", description: "Protocol Network audio playback and queue controls." },
  fun: { name: "games", description: "Protocol Network recreational simulations and archives." },
};
class CommandHandler {
  constructor(client) {
    this.client = client;
    this.commandsDir = path.join(__dirname, "..", "commands");
  }
  /**
   * loadAll() - walks the directory tree and loads every valid command.
   * Grouped folders are merged into a single parent command per category;
   * every other folder registers its files as flat top-level commands.
   */
  async loadAll() {
    const files = this.#walkDir(this.commandsDir).filter(
      (f) => f.endsWith(".js") && !f.includes("commandHandler.js"),
    );
    // category -> { config, subcommands: [], executors: Collection }
    const groups = new Map();
    let loaded = 0;
    let subcommandCount = 0;
    for (const file of files) {
      try {
        // Clear require cache in development for hot reloads
        delete require.cache[require.resolve(file)];
        const command = require(file);
        if (!command.data || !command.execute) {
          // Shared infrastructure (e.g. gameUtils.js) - not a command.
          logger.debug(`Skipping ${path.basename(file)} - no command exports`);
          continue;
        }
        const category = path.relative(this.commandsDir, file).split(path.sep)[0];
        const group = GROUPED_CATEGORIES[category];
        if (group) {
          if (!(command.data instanceof SlashCommandSubcommandBuilder)) {
            logger.warn(
              `Skipping ${path.basename(file)} - files in src/commands/${category}/ must export a SlashCommandSubcommandBuilder`,
            );
            continue;
          }
          if (!groups.has(category)) {
            groups.set(category, { config: group, subcommands: [], executors: new Collection() });
          }
          const entry = groups.get(category);
          entry.subcommands.push(command.data);
          entry.executors.set(command.data.name, command.execute);
          subcommandCount++;
          logger.debug(`Loaded subcommand: /${group.name} ${command.data.name}`);
          continue;
        }
        command.category = category;
        this.client.commands.set(command.data.name, command);
        logger.debug(`Loaded command: /${command.data.name}`);
        loaded++;
      } catch (err) {
        logger.error(`Failed to load command ${file}:`, err);
      }
    }
    // Merge each grouped category into one parent slash command.
    for (const [category, entry] of groups) {
      const builder = new SlashCommandBuilder()
        .setName(entry.config.name)
        .setDescription(entry.config.description);
      for (const sub of entry.subcommands) {
        builder.addSubcommand(sub);
      }
      const executors = entry.executors;
      const groupName = entry.config.name;
      this.client.commands.set(groupName, {
        data: builder,
        category,
        subcommands: entry.subcommands.map((sub) => ({
          name: sub.name,
          description: sub.description,
        })),
        async execute(interaction, client) {
          const subName = interaction.options.getSubcommand();
          const subExecute = executors.get(subName);
          if (!subExecute) {
            throw new Error(`Unknown /${groupName} subcommand: ${subName}`);
          }
          return subExecute(interaction, client);
        },
      });
      logger.debug(`Loaded grouped command: /${groupName}`);
      loaded++;
    }
    logger.info(
      `Loaded ${loaded} top-level slash command(s)` +
        (subcommandCount ? ` (${subcommandCount} subcommands in ${groups.size} grouped command(s)).` : "."),
    );
  }
  /**
   * Recursively returns all .js file paths under a directory.
   * @private
   */
  #walkDir(dir) {
    const results = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        results.push(...this.#walkDir(full));
      } else if (entry.isFile() && entry.name.endsWith(".js")) {
        results.push(full);
      }
    }
    return results;
  }
}
module.exports = CommandHandler;
