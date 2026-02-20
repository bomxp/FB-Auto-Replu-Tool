import PQueue from 'p-queue';
import logger from '../utils/logger.js';

const AGENT = 'ReplyAgent';
const MAX_CONCURRENCY = 3;

const REPLY_TEMPLATES = [
  'Cảm ơn bạn nhiều nha! Chúc bạn và gia đình năm mới an khang thịnh vượng 🎉',
  'Dạ, cảm ơn bạn! Chúc gia đình bạn năm mới sức khỏe, hạnh phúc ✨',
  'Cảm ơn bạn nhé! Năm mới chúc bạn vạn sự như ý, tấn tài tấn lộc 🌸',
  'Ôi cảm ơn bạn! Chúc bạn Tết vui vẻ bên gia đình nha 🎉✨',
  'Cảm ơn nha! Chúc bạn năm Bính Ngọ 2026 thật nhiều niềm vui và sức khỏe',
  'Dạ cảm ơn bạn! Mong năm mới mang đến thật nhiều điều tốt đẹp cho bạn 🌸',
  'Wow cảm ơn bạn nha! Chúc bạn và người thân năm mới phát tài phát lộc ✨',
  'Cảm ơn bạn nhé, chúc Tết 2026 bạn luôn bình an, hạnh phúc 🎉',
  'Dạ, cảm ơn nhiều! Năm mới chúc bạn tràn đầy năng lượng và may mắn 🌸',
  'Cảm ơn bạn! Chúc gia đình bạn một năm mới thật trọn vẹn và ấm áp ✨',
];

let usedIndices = [];

/**
 * Pick a random reply template without repeating until all are used.
 */
function pickReply() {
  if (usedIndices.length >= REPLY_TEMPLATES.length) {
    usedIndices = [];
  }
  const available = REPLY_TEMPLATES.map((_, i) => i).filter((i) => !usedIndices.includes(i));
  const pick = available[Math.floor(Math.random() * available.length)];
  usedIndices.push(pick);
  return REPLY_TEMPLATES[pick];
}

/**
 * Generate a reply for a single comment using local templates.
 */
async function generateReply(comment, index) {
  logger.info(AGENT, `Worker processing comment #${index + 1}...`);
  const reply = pickReply();
  logger.success(AGENT, `Generated reply for comment #${index + 1}`);
  return reply;
}

/**
 * Process multiple comments in parallel (max 3 concurrent).
 *
 * @param {string[]} comments - Filtered comment list.
 * @returns {Promise<Array<{comment: string, reply: string}>>}
 */
export async function generateReplies(comments) {
  logger.info(AGENT, `Processing ${comments.length} comments (max ${MAX_CONCURRENCY} parallel)...`);

  const queue = new PQueue({ concurrency: MAX_CONCURRENCY });
  const results = [];

  const tasks = comments.map((comment, index) =>
    queue.add(async () => {
      const reply = await generateReply(comment, index);
      results.push({ comment, reply, index });
    })
  );

  await Promise.all(tasks);

  // Sort by original index to maintain order
  results.sort((a, b) => a.index - b.index);

  logger.success(AGENT, `All ${results.length} replies generated`);
  return results;
}
