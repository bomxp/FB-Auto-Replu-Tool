import logger from '../utils/logger.js';

const AGENT = 'FilterAgent';
const MAX_COMMENTS = 5;

/**
 * Check if a string consists only of emojis / symbols (no real text).
 */
function isOnlyEmoji(text) {
  const stripped = text.replace(
    /[\p{Emoji_Presentation}\p{Extended_Pictographic}\s\u200d\ufe0f]/gu,
    ''
  );
  return stripped.length === 0;
}

/**
 * Filter raw comments: remove empty, emoji-only, very short, and duplicates.
 * Limit to MAX_COMMENTS.
 *
 * @param {string[]} rawComments
 * @returns {string[]} cleaned comment list (max 5)
 */
export function filterComments(rawComments) {
  logger.info(AGENT, `Received ${rawComments.length} raw comments to filter`);

  const seen = new Set();
  const cleaned = [];

  for (const comment of rawComments) {
    const text = comment.trim();

    // Skip empty
    if (!text) {
      logger.warn(AGENT, 'Removed empty comment');
      continue;
    }

    // Skip very short (< 3 characters)
    if (text.length < 3) {
      logger.warn(AGENT, `Removed short comment: "${text}"`);
      continue;
    }

    // Skip emoji-only
    if (isOnlyEmoji(text)) {
      logger.warn(AGENT, `Removed emoji-only comment: "${text}"`);
      continue;
    }

    // Skip duplicates
    const normalized = text.toLowerCase();
    if (seen.has(normalized)) {
      logger.warn(AGENT, `Removed duplicate comment: "${text}"`);
      continue;
    }
    seen.add(normalized);

    cleaned.push(text);

    if (cleaned.length >= MAX_COMMENTS) {
      logger.info(AGENT, `Reached max ${MAX_COMMENTS} comments, stopping`);
      break;
    }
  }

  logger.success(AGENT, `Filtered down to ${cleaned.length} comments`);
  return cleaned;
}
