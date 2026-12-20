# Graph Report - pengmin-bot  (2026-12-20)

## Corpus Check
- 57 files · ~64,670 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .kiro 2)

## Summary
- 398 nodes · 878 edges · 14 communities (11 shown, 3 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 89 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `94be7ad0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- musicManager.js
- logger.js
- gameUtils.js
- database.js
- package.json
- MusicManager
- bot.js
- tools.js
- proactiveEngine.js
- sentimentAnalyzer.js
- auth.js
- guess.js
- ytdlpPlugin.js
- help.js

## God Nodes (most connected - your core abstractions)
1. `discord.js` - 29 edges
2. `chat()` - 24 edges
3. `MusicManager` - 21 edges
4. `createErrorEmbed()` - 21 edges
5. `handleMessage()` - 18 edges
6. `createInfoEmbed()` - 15 edges
7. `execute()` - 15 edges
8. `musicManager` - 13 edges
9. `execute()` - 13 edges
10. `execute()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `handleMessage()` --calls--> `hasImages()`  [EXTRACTED]
  src/ai/aiController.js → src/ai/visionService.js
- `getActivePersona()` --calls--> `getActivePersona()`  [EXTRACTED]
  src/ai/personaManager.js → src/memory/database.js
- `getHistory()` --calls--> `loadHistory()`  [EXTRACTED]
  src/memory/memoryManager.js → src/memory/database.js
- `ytdlpExec()` --calls--> `ytdlpCookieArgs()`  [EXTRACTED]
  src/music/ytdlpPlugin.js → src/music/ytdlpOptions.js
- `enrichProfileAsync()` --calls--> `update()`  [EXTRACTED]
  src/ai/aiController.js → src/memory/userProfileStore.js

## Import Cycles
- None detected.

## Communities (14 total, 3 thin omitted)

### Community 0 - "musicManager.js"
Cohesion: 0.08
Nodes (46): discord.js, execute(), { SlashCommandSubcommandBuilder }, execute(), { SlashCommandSubcommandBuilder }, execute(), { SlashCommandSubcommandBuilder }, execute() (+38 more)

### Community 1 - "logger.js"
Cohesion: 0.07
Nodes (34): enrichProfileAsync(), handleImageMessage(), handleMessage(), handleMessageCore(), AI_CONFIG, chat(), extractProfileInsights(), OpenAI (+26 more)

### Community 2 - "gameUtils.js"
Cohesion: 0.13
Nodes (41): buildSystemPrompt(), ROLE_MODIFIERS, execute(), flipCoin(), resolveCoinflip(), SIDE_EMOJI, SIDES, { SlashCommandSubcommandBuilder, ButtonStyle } (+33 more)

### Community 3 - "database.js"
Cohesion: 0.07
Nodes (36): summarize(), DATA_DIR, DEFAULT_CONTEXT, DEFAULT_PERSONA, fs, invalidateCache(), path, personaCache (+28 more)

### Community 4 - "package.json"
Cohesion: 0.07
Nodes (38): dependencies, axios@^1.15.0, discord.js@^14.26.2, @discordjs/opus@^0.10.0, @discordjs/voice@^0.19.2, distube@^5.2.3, @distube/youtube@^1.0.4, @distube/yt-dlp@^2.0.1 (+30 more)

### Community 6 - "bot.js"
Cohesion: 0.14
Nodes (10): HEALTH_PORT, http, missing, REQUIRED_ENV, {
  Client,
  GatewayIntentBits,
  Partials,
  Collection,
  REST,
  Routes,
}, createBot(), registerSlashCommands(), CommandHandler (+2 more)

### Community 7 - "tools.js"
Cohesion: 0.10
Nodes (21): buildCodeSummary(), detectLanguage(), executeTool(), getGif(), getLatestNews(), getWeather(), readCodeSnippet(), searchWeb() (+13 more)

### Community 8 - "proactiveEngine.js"
Cohesion: 0.14
Nodes (22): _behaviors, cron, fetchChannel(), _firedMilestones, getConfig(), GUILD_MILESTONE_THRESHOLDS, init(), _memoryConfigs (+14 more)

### Community 9 - "sentimentAnalyzer.js"
Cohesion: 0.29
Nodes (9): aiEnhancedAnalyze(), analyze(), analyzeHistory(), detectPrimaryEmotion(), EMOTION_MAP, heuristicAnalyze(), NEGATIVE_KEYWORDS, POSITIVE_KEYWORDS (+1 more)

### Community 12 - "ytdlpPlugin.js"
Cohesion: 0.10
Nodes (16): fs, GROUPED_CATEGORIES, path, { SlashCommandBuilder, SlashCommandSubcommandBuilder, Collection }, COOKIE_ERROR_PATTERNS, fs, isCookieAuthError(), path (+8 more)

### Community 13 - "help.js"
Cohesion: 0.36
Nodes (7): AI_PERSONA_COMMANDS, CATEGORY_ORDER, categoryLabel(), chunkLines(), execute(), jsonSubcommands(), { SlashCommandBuilder, EmbedBuilder }

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `discord.js` connect `musicManager.js` to `gameUtils.js`, `database.js`, `package.json`, `bot.js`, `tools.js`, `proactiveEngine.js`, `guess.js`, `ytdlpPlugin.js`, `help.js`?**
  _High betweenness centrality (0.221) - this node is a cross-community bridge._
- **Should `musicManager.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07548076923076923 - nodes in this community are weakly interconnected._
- **Why does `MusicManager` connect `MusicManager` to `musicManager.js`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Should `logger.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07164404223227752 - nodes in this community are weakly interconnected._
- **Why does `chat()` connect `logger.js` to `gameUtils.js`, `proactiveEngine.js`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `gameUtils.js` be split into smaller, more focused modules?**
  _Cohesion score 0.12755102040816327 - nodes in this community are weakly interconnected._
- **Should `database.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06868686868686869 - nodes in this community are weakly interconnected._