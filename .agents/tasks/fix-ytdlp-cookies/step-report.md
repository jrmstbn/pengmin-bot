# Step report — yt-dlp cookie auth + bot-check error mapping (fix-ytdlp-cookies)

## Commits
- Base (before the first commit of this task): `154d64e` "docs: record grouped-command step report and deploy steps".
- `3553f15` "feat(music): optional yt-dlp cookie auth and operator guidance for YouTube bot-check" — dependency check, optional cookie env support (`YTDLP_COOKIES_FILE` preferred, `YTDLP_COOKIES_FROM_BROWSER` fallback), arg wiring into every yt-dlp invocation, `describeYtdlpError` guidance mapping in `play.js`/`search.js`, docs + steering env table + gitignore patterns. Full version/reproduction evidence is in that commit's message.
- Follow-up fix for the review blocker (see below).

## Review blocker addressed
Verdict CHANGES_REQUESTED (`.agents/tasks/fix-ytdlp-cookies/review.json`) flagged one blocker: with `--ignore-errors`, a fully bot-gated `ytsearch` exits 0 with `entries [null]`, so the old code fell through to `"No URL in yt-dlp result"` / `"No results found."`, discarding the bot-check stderr and never reaching the cookie guidance mapping — on exactly the reported `/music play "sakit mo na"` path.

Fix (scoped to the two ytsearch invocations):
- `src/music/musicManager.js` `ytdlpJson()`: parse stdout first; when the parsed result holds no usable entry (entries array with no `webpage_url`/`url`, or no direct URL) and stderr is non-empty, reject with `new Error(stderr.trim())`; otherwise resolve the parsed data as before.
- `src/commands/music/search.js` `searchYouTube()`: same shape — filter usable entries, and reject with the captured stderr when the usable set is empty and stderr is non-empty; otherwise resolve the filtered list as before.
- No other production behavior changes: clean empty searches still produce the previous generic messages, usable entries still resolve even when stderr carries warnings, and all non-cookie error classes keep their existing embeds.

## Verification (this follow-up commit)
- `node --check` exit 0 on `src/music/musicManager.js`, `src/commands/music/search.js`, `src/commands/music/play.js`, `src/music/ytdlpOptions.js`.
- Throwaway assertion harness (temp file, not committed) with `child_process.execFile` stubbed to the recorded gated-search shape (exit 0, `entries [null]`, bot-check stderr), driving the real `play.js`/`search.js` `execute()` and `musicManager.play()`:
  - gated search on both command paths surfaces the embed guidance naming `YTDLP_COOKIES_FILE`; the bot-check stderr now also reaches the logger.
  - clean empty search (`entries [null]`, empty stderr) keeps the previous generic embeds ("An error occurred while processing your request." / "No results found.").
  - usable entry alongside noisy stderr still resolves to its URL (no false rejection).
  - `describeYtdlpError` maps the sample "Sign in to confirm" error to guidance and returns null for other errors; `ytdlpCookieArgs()` is empty with no env vars.
- Direct binary re-check (project binary, project flags, no cookies): `yt-dlp --version` = 2026.12.12; one `ytsearch1:sakit mo na` invocation exited 1, an immediately repeated identical invocation exited 0 and returned the full playable entry for `DKnNkqtGgzM` — the bot-check is intermittent, which is exactly the masked-exit-0 shape the stderr-rejection guard now covers.

## Standing notes
- yt-dlp binary 2026.12.12 and `@distube/yt-dlp` 2.0.1 were already the newest available; no lockfile change was possible.
- No cookies file exists on this machine; cookie wiring is verified by unit-level arg assertions only. No cookie file was created, read, or committed.
- `YTDLP_PROXY` remains unimplemented (flagged, out of scope).
