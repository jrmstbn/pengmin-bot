# Grouped slash commands: /music and /games (Option C)

The command layer now registers two grouped top-level commands instead of seventeen flat ones: `/music` with eleven subcommands (play, search, pause, resume, skip, stop, queue, loop, volume, nowplaying, leave) and `/games` with six (trivia, rps, wordscramble, coinflip, guess, gif), plus the six unchanged flat utility commands. The handler gained a folder-to-parent mapping (`music/` → `/music`, `fun/` → `/games`); each command file swapped its `SlashCommandBuilder` for a `SlashCommandSubcommandBuilder` and nothing else, so every `execute()` body, the music pending-callback flow, logging, and error handling are byte-identical to before. `/help` was rewritten to list commands by category (Music, Games, AI & Persona, Utility) with subcommands expanded inline. Steering docs describe the new folder → grouped-command convention, and `product.md`'s Slash Commands bullet was updated because it named the old flat commands. The coder's recorded verification (require-checks, a structure assertion script exercising the real `loadAll()`, and `node --check`) covers the judged outcomes exactly: 2 grouped commands with 11 and 6 subcommands, 6 flat commands, descriptions on every subcommand, lowercase names, `gameUtils.js` excluded.

**Watch for:** until the deploy-time re-registration runs, Discord clients still show the old flat commands and clicking one produces no response at all — the dispatcher silently ignores unknown command names (confirmed, see details). The loader also downgraded its "skipping incomplete file" log from warn to debug, so a malformed command file now vanishes without a trace at the default log level (confirmed). Neither blocks the merge; both have cheap fixes.

**Verdict**: APPROVED

## High-level view

The loader is the only piece that changed shape. `commandHandler.loadAll()` still walks `src/commands/**` recursively, but files under a grouped folder are collected into a per-category bucket and merged into one parent `SlashCommandBuilder` at the end, registered as a single client command whose `execute()` resolves `interaction.options.getSubcommand()` and forwards to the subcommand file's original `execute(interaction, client)`. Utility files keep flat registration with a `.category` stamp the new `/help` consumes. Because dispatch in `bot.js` (`client.commands.get(interaction.commandName)`) and registration in `bot.js`'s REST PUT both operate on parent commands, neither file needed to change, and the subcommand options serialize through `data.toJSON()` unchanged.

The seventeen command files received only the builder swap. This is what keeps the risk low: option definitions moved onto the subcommand builder, and `search.js`'s two user-facing strings now say `/music search` and `/music play`. A repo-wide search confirms no other user-facing string still references the old flat command names — the remaining `/play` mentions are code comments and the steering note that deliberately documents pruning.

The deploy path is the main operational consequence. The picker is only cleaned after the user boots once with `REGISTER_COMMANDS=true`; before that, clients show stale flat commands that will no-op once the bot restarts on this code. The step report records the exact re-registration steps, including that the global PUT also prunes the stale flat commands and that guild-scoped registrations, if any exist, are not covered.

## Issues (3)

1. **Stale flat commands silently no-op after restart** — between deploying this code and running the one-time `REGISTER_COMMANDS=true` boot, old flat commands stay visible in Discord and produce zero response when clicked, because `bot.js` returns early on unknown `commandName`. Consider replying with an ephemeral "directive retired" message for unknown commands, or re-register immediately on deploy.
2. **Incomplete command files now skip at debug level** — the loader logs a missing-`data`/`execute` skip via `logger.debug`, so a typo'd command file disappears without a trace at the default `LOG_LEVEL=info`; this was a warn before. Restore warn-level visibility for files that export something command-like but incomplete.
3. **Duplicate subcommand names in one category collapse silently** — two files in `src/commands/music/` (or `fun/`) with the same `setName` overwrite each other in the executors `Collection` while both still get `addSubcommand`-ed onto the parent, producing a builder/executor mismatch or an API rejection at registration time. A duplicate-name check in the grouped bucket would make this fail loudly at load time.

<details>
<summary>Details</summary>

### Folder-to-parent mapping in the command handler

`GROUPED_CATEGORIES` maps the first path segment under `src/commands/` to a parent command name and description (`music` → `/music`, `fun` → `/games`). During the walk, grouped files are validated with an `instanceof SlashCommandSubcommandBuilder` check — a file in a grouped folder that still exports a top-level builder is skipped with a warn naming the folder, which is the right failure mode for the most likely migration mistake. Valid subcommand builders are pushed onto a per-category list and their executors into a `Collection` keyed by subcommand name; after the walk, each category becomes one parent builder with `addSubcommand` per file, registered on the client with `.category` and a `.subcommands` name/description summary that `/help` reads.

Dispatch flows through the parent command object's `execute()`, which resolves `interaction.options.getSubcommand()` and forwards `interaction` and `client` to the subcommand file's original executor unchanged. An unknown subcommand name throws and lands in `bot.js`'s existing command-error handler, so the failure mode there is a visible error rather than silence — it only becomes reachable if the registration payload and the executors map diverge. Utility and any future non-grouped folders keep the previous flat path, now with `command.category` attached so `/help` can classify them, and `gameUtils.js` is skipped in the same branch as intended.

### Stale-picker window and the unknown-command path

`bot.js` dispatches with `client.commands.get(interaction.commandName)` and returns early when the lookup misses. That behavior is unchanged from the base branch, but this change makes it user-visible in a new way: every old flat command (`/play`, `/trivia`, `/gif`, etc.) still exists Discord-side until the global application-command PUT replaces the set, and during that window each of them resolves to no command object and no response is sent (confirmed — `bot.js` interaction handler returns without replying on a cache miss). The window is bounded by how quickly the deploy-time re-registration runs, and the step report documents the steps, so this is an operational note rather than a code fix requirement. The cheap hardening is an ephemeral reply on the cache-miss path so stale pickers at least get feedback instead of silence.

### Loader logging visibility

Two log-level changes ride along in the handler. The grouped-builder-type mismatch warns, which is good. But the shared-infra skip (`!command.data || !command.execute`) moved from warn to debug on the reasoning that `gameUtils.js` is expected and shouldn't be noisy. That reasoning holds for `gameUtils.js` and breaks for the next contributor whose command file has a typo'd or missing export — at the default `LOG_LEVEL=info` the file now loads nothing and logs nothing. Since `gameUtils.js` is a single known filename, skipping that specific export shape at debug and everything else at warn would keep the signal.

Relatedly, the grouped bucket has no duplicate-name guard: two same-named subcommand files would silently overwrite each other in the executors `Collection` while both builders still land on the parent, and the divergence would only surface at registration (Discord rejects duplicate option names) or at dispatch (one name resolves to the wrong or missing executor). A one-line existence check when setting into the collection would fail this loudly at load time.

### /help rewrite

The new `/help` classifies from the registered command objects — grouped parents carry `music`/`fun` categories, flat commands carry their folder — and pins `/persona`, `/memory`, `/proactive` into an "AI & Persona" section. Flat commands expand their own subcommands by filtering `data.toJSON()` options for type 1; that assumption is confirmed against how `persona.js`, `memory.js`, and `proactive.js` are actually built (`addSubcommand`, no subcommand groups), but it would silently drop subcommands if a flat command ever adopts subcommand groups (type 2). Field values are chunked under Discord's 1024-character field cap; note the grouped-parent expansion reads the loader's `.subcommands` summary while flat expansion re-serializes the builder, so the two paths could drift if one is changed without the other.

### Scope and constraint compliance

The diff touches exactly the sanctioned surface: the handler, seventeen command files' builder lines, `help.js`, the three steering docs, and hook-generated `graphify-out/` artifacts plus the task step report committed alongside. No file under `src/ai/`, `src/memory/`, `src/middleware/`, or `src/music/` changed; CommonJS `require`/`module.exports` is preserved throughout; the bot was not started and `REGISTER_COMMANDS` was not run, per the constraints. The `product.md` edit is limited to the one bullet that named the old flat commands, matching decision 7's exception. The verification results recorded in the commit messages match the judged outcomes, including the assertion script's `Loaded 8 top-level slash command(s) (17 subcommands in 2 grouped command(s))`.

### Test coverage

There is no automated command-layer test suite in the repo, and none was added. The recorded verification substitutes reasonably: the structure assertion script exercised the real `loadAll()` against a fake client and asserted the exact command shape (grouped counts, flat names, per-subcommand descriptions, lowercase names), and the require-check plus `node --check` cover load-time and syntax failures. What remains unexercised until deploy: actual Discord registration of the merged parent payloads (the first place a duplicate-name or builder/executor divergence would surface), subcommand dispatch of a real interaction through the parent `execute()`, and the rendered `/help` embed against a live command set. All three are one manual pass on the deploy the user already has to perform.

</details>

<details>
<summary>Files changed</summary>

- `src/handlers/commandHandler.js` — folder-to-parent mapping, grouped bucket merge, subcommand dispatch, category metadata
- `src/commands/music/*.js` (11 files) — builder swap to `SlashCommandSubcommandBuilder`; `search.js` also updates two user-facing strings to `/music search` / `/music play`
- `src/commands/fun/*.js` (6 files) — builder swap to `SlashCommandSubcommandBuilder`
- `src/commands/utility/help.js` — rewritten category-grouped listing with subcommand expansion and field chunking
- `.kiro/steering/structure.md`, `.kiro/steering/tech.md`, `.kiro/steering/product.md` — grouped-command convention, registration notes, Slash Commands bullet
- `graphify-out/**`, `.agents/tasks/group-slash-commands/step-report.md` — hook-generated graph rebuild and recorded step report

Full diff: `git diff 97c717f451cabe007af00a49469bb34be5c40867...HEAD`

</details>
