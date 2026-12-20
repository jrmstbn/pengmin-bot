/**
 * src/music/ytdlpOptions.js — shared yt-dlp invocation options
 *
 * Optional cookie authentication for YouTube extraction, driven by env vars.
 * Both default to unset, in which case no extra flags are passed and behavior
 * is unchanged from before.
 *
 *   YTDLP_COOKIES_FILE          path to an exported YouTube cookies.txt
 *                               (relative paths resolve against the bot's
 *                               working directory). Preferred mechanism —
 *                               browser-cookie extraction can fail when the
 *                               bot runs as a service.
 *   YTDLP_COOKIES_FROM_BROWSER  browser profile name passed to yt-dlp's
 *                               --cookies-from-browser (e.g. "chrome",
 *                               "edge", "firefox").
 *
 * When both are set, the cookies file wins; when the file is missing we fall
 * back to the browser option and warn once. Cookie contents are never logged.
 */

const fs = require("fs");
const path = require("path");
const logger = require("../utils/logger");

let warnedMissingCookiesFile = false;

/**
 * ytdlpCookieArgs()
 * Returns extra yt-dlp CLI args for cookie authentication, or [] when no
 * cookie env var is configured (the unchanged default path).
 */
function ytdlpCookieArgs() {
  const cookiesFile = process.env.YTDLP_COOKIES_FILE?.trim();
  const cookiesBrowser = process.env.YTDLP_COOKIES_FROM_BROWSER?.trim();

  if (cookiesFile) {
    const absPath = path.isAbsolute(cookiesFile)
      ? cookiesFile
      : path.join(process.cwd(), cookiesFile);
    if (fs.existsSync(absPath)) {
      logger.debug(`[Music] yt-dlp using cookies file: ${absPath}`);
      return ["--cookies", absPath];
    }
    if (!warnedMissingCookiesFile) {
      warnedMissingCookiesFile = true;
      logger.warn(
        `[Music] YTDLP_COOKIES_FILE is set but the file was not found (${absPath}) — YouTube cookie auth disabled.`
      );
    }
    if (cookiesBrowser) return ["--cookies-from-browser", cookiesBrowser];
    return [];
  }

  if (cookiesBrowser) {
    logger.debug(`[Music] yt-dlp using cookies from browser: ${cookiesBrowser}`);
    return ["--cookies-from-browser", cookiesBrowser];
  }

  return [];
}

/**
 * Substrings that identify YouTube's "Sign in to confirm you're not a bot"
 * bot-check failure class in yt-dlp stderr.
 */
const COOKIE_ERROR_PATTERNS = [
  "sign in to confirm",
  "cookies for the authentication",
  "cookies-from-browser",
];

/**
 * isCookieAuthError()
 * True when a yt-dlp / DisTube error message belongs to the YouTube
 * cookie-authentication failure class.
 */
function isCookieAuthError(error) {
  const message = String(error?.message ?? error ?? "").toLowerCase();
  return COOKIE_ERROR_PATTERNS.some((pattern) => message.includes(pattern));
}

/**
 * describeYtdlpError()
 * Maps an extraction error to an operator-facing guidance message.
 * Returns null for every other error class so callers keep their existing
 * generic message.
 */
function describeYtdlpError(error) {
  if (!isCookieAuthError(error)) return null;
  return (
    "YouTube refuses to release that track until it receives cookie authentication. " +
    "Operator action required: set `YTDLP_COOKIES_FILE` to an exported YouTube cookies.txt " +
    "(or `YTDLP_COOKIES_FROM_BROWSER` to a browser profile) in `.env`, then restart the bot. " +
    "See instructions/music/MUSIC_SETUP.md for export steps."
  );
}

module.exports = { ytdlpCookieArgs, isCookieAuthError, describeYtdlpError };
