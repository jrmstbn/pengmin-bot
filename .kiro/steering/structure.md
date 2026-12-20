# Project Structure

```
pengmin-bot/
├── index.js                  # Entry point — env validation, process guards, bot boot
├── src/
│   ├── bot.js                # Discord client setup, event routing (keep thin)
│   ├── ai/
│   │   ├── aiController.js   # Orchestration: memory → prompt → AI → Discord reply
│   │   ├── aiService.js      # OpenAI API only: chat() agentic loop + summarize()
│   │   ├── prompts.js        # System prompt builder (persona + context + role modifiers)
│   │   └── tools.js          # Tool definitions (OpenAI format) + executors
│   ├── commands/
│   │   ├── fun/              # trivia, rps, wordscramble, coinflip, guess, gif (gameUtils.js = shared game infra, not a command)
│   │   ├── music/            # play, pause, resume, skip, stop, queue, loop, volume, nowplaying, leave, search
│   │   └── utility/          # ping, help, userinfo, memory, persona, proactive
│   ├── handlers/
│   │   └── commandHandler.js # Auto-loads commands; music/ and fun/ merge into grouped /music and /games
│   ├── memory/
│   │   ├── memoryManager.js  # Two-tier memory: in-process Map + optional PostgreSQL
│   │   └── database.js       # PostgreSQL adapter (no-op if DATABASE_URL not set)
│   ├── middleware/
│   │   ├── rateLimiter.js    # Per-user rate limiting for AI interactions
│   │   └── security.js       # Input sanitization, URL safety checks
│   ├── music/
│   │   ├── musicManager.js   # DisTube wrapper — singleton, exposes play/pause/skip/etc.
│   │   └── musicUtils.js     # Embed builders for music responses
│   └── utils/
│       ├── logger.js         # Shared logger
│       └── helpers.js        # chunkMessage() and other utilities
├── data/
│   ├── persona.md            # Bot character definition (loaded once at startup)
│   └── context.md            # World/lore context for the AI system prompt
├── scripts/
│   └── auth.js               # Standalone utility script
└── .env                      # Environment variables (never commit)
```

## Key Architectural Patterns

- **Layered AI pipeline**: `bot.js` → `aiController.js` (orchestration) → `aiService.js` (API only). Each layer has a single responsibility. Swap the AI provider by changing only `aiService.js`.
- **Grouped auto-loading commands**: Folders map to parent commands — every `.js` file in `src/commands/music/` becomes a subcommand of `/music`, every file in `src/commands/fun/` a subcommand of `/games`, and files in `src/commands/utility/` (or any other folder) register as flat top-level commands. The loader merges each file's `SlashCommandSubcommandBuilder` into the parent builder and dispatches execution via `interaction.options.getSubcommand()` to that file's `execute()`. Shared infra files (e.g. `fun/gameUtils.js`) that export no `{ data, execute }` are skipped.
- **Singleton services**: `musicManager` and `memoryManager` are module-level singletons — import directly, don't instantiate.
- **Per-guild callbacks**: Music commands register one-shot `{ onPlay, onAdd, onErr }` callbacks via `musicManager.setPendingCallback()` before calling `play()`. Central DisTube event handlers dispatch and clean up immediately.
- **Optional persistence**: All DB calls are guarded by `db.isEnabled()`. The bot runs fully in-memory without `DATABASE_URL`.
- **Persona files loaded once**: `data/persona.md` and `data/context.md` are read at `prompts.js` module load time, not on every message.

## Adding New Things

- **New slash command**: pick the folder that matches the desired registration shape. For a new `/music` or `/games` subcommand, create a `.js` file in `src/commands/music/` or `src/commands/fun/` exporting `{ data: SlashCommandSubcommandBuilder (name, description, options), execute(interaction, client) }` — it merges into the grouped parent command automatically. For a flat top-level command, create the file in `src/commands/utility/` (or a new folder) exporting `{ data: SlashCommandBuilder, execute(interaction, client) }`. Subcommand and command names must be lowercase with no spaces; Discord allows only two levels of nesting (base command -> subcommand).
- **New AI tool**: Add a definition to `TOOL_DEFINITIONS` and a case in `executeTool()` in `src/ai/tools.js`. No other file needs to change.
- **New role modifier**: Add an entry to `ROLE_MODIFIERS` in `src/ai/prompts.js`. Order determines priority — first match wins.
