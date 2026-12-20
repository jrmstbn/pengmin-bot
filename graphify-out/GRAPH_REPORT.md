# Graph Report - pengmin-bot  (2026-12-20)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 384 nodes · 843 edges · 12 communities (10 shown, 2 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 86 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bc4ddfc0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11

## God Nodes (most connected - your core abstractions)
1. `discord.js` - 28 edges
2. `chat()` - 24 edges
3. `MusicManager` - 21 edges
4. `createErrorEmbed()` - 21 edges
5. `handleMessage()` - 18 edges
6. `createInfoEmbed()` - 15 edges
7. `execute()` - 15 edges
8. `execute()` - 13 edges
9. `execute()` - 13 edges
10. `execute()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `getConfig()` --calls--> `loadProactiveConfig()`  [EXTRACTED]
  src/ai/proactiveEngine.js → src/memory/database.js
- `setConfig()` --calls--> `saveProactiveConfig()`  [EXTRACTED]
  src/ai/proactiveEngine.js → src/memory/database.js
- `handleMessage()` --calls--> `hasImages()`  [EXTRACTED]
  src/ai/aiController.js → src/ai/visionService.js
- `getActivePersona()` --calls--> `getActivePersona()`  [EXTRACTED]
  src/ai/personaManager.js → src/memory/database.js
- `getHistory()` --calls--> `loadHistory()`  [EXTRACTED]
  src/memory/memoryManager.js → src/memory/database.js

## Import Cycles
- None detected.

## Communities (12 total, 2 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.07
Nodes (44): discord.js, execute(), { SlashCommandBuilder }, execute(), { SlashCommandBuilder }, execute(), { SlashCommandBuilder }, execute() (+36 more)

### Community 1 - "Community 1"
Cohesion: 0.06
Nodes (42): AI_CONFIG, chat(), OpenAI, safeParseJSON(), streamFinalResponse(), _behaviors, cron, fetchChannel() (+34 more)

### Community 2 - "Community 2"
Cohesion: 0.13
Nodes (41): buildSystemPrompt(), ROLE_MODIFIERS, execute(), flipCoin(), resolveCoinflip(), SIDE_EMOJI, SIDES, { SlashCommandBuilder, ButtonStyle } (+33 more)

### Community 3 - "Community 3"
Cohesion: 0.09
Nodes (32): enrichProfileAsync(), handleImageMessage(), handleMessage(), handleMessageCore(), extractProfileInsights(), summarize(), BLOCKLIST_PATTERNS, check() (+24 more)

### Community 4 - "Community 4"
Cohesion: 0.07
Nodes (38): dependencies, axios@^1.15.0, discord.js@^14.26.2, @discordjs/opus@^0.10.0, @discordjs/voice@^0.19.2, distube@^5.2.3, @distube/youtube@^1.0.4, @distube/yt-dlp@^2.0.1 (+30 more)

### Community 5 - "Community 5"
Cohesion: 0.09
Nodes (10): MusicManager, ytdlpJson(), BASE_FLAGS, { execFile }, path, { PlayableExtractorPlugin, Song }, YT_PATTERNS, YTDLP_BIN (+2 more)

### Community 6 - "Community 6"
Cohesion: 0.10
Nodes (14): HEALTH_PORT, http, missing, REQUIRED_ENV, {
  Client,
  GatewayIntentBits,
  Partials,
  Collection,
  REST,
  Routes,
}, createBot(), registerSlashCommands(), CommandHandler (+6 more)

### Community 7 - "Community 7"
Cohesion: 0.11
Nodes (19): buildCodeSummary(), detectLanguage(), executeTool(), getGif(), getLatestNews(), getWeather(), readCodeSnippet(), searchWeb() (+11 more)

### Community 8 - "Community 8"
Cohesion: 0.11
Nodes (18): DATA_DIR, DEFAULT_CONTEXT, DEFAULT_PERSONA, fs, invalidateCache(), path, personaCache, execute() (+10 more)

### Community 9 - "Community 9"
Cohesion: 0.29
Nodes (9): aiEnhancedAnalyze(), analyze(), analyzeHistory(), detectPrimaryEmotion(), EMOTION_MAP, heuristicAnalyze(), NEGATIVE_KEYWORDS, POSITIVE_KEYWORDS (+1 more)

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `discord.js` connect `Community 0` to `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 6`, `Community 7`, `Community 8`, `Community 11`?**
  _High betweenness centrality (0.200) - this node is a cross-community bridge._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.07390873015873016 - nodes in this community are weakly interconnected._
- **Why does `MusicManager` connect `Community 5` to `Community 0`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.06428571428571428 - nodes in this community are weakly interconnected._
- **Why does `chat()` connect `Community 1` to `Community 2`, `Community 3`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.12755102040816327 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.08826945412311266 - nodes in this community are weakly interconnected._