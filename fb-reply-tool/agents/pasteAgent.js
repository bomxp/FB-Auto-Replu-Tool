import logger from '../utils/logger.js';
import { sleep } from '../utils/delay.js';

const AGENT = 'PasteAgent';

/**
 * Focus the comment reply box for a given comment and paste text.
 *
 * @param {import('puppeteer-core').Page} page - The Puppeteer page
 * @param {string} replyText - The reply to paste
 * @param {number} index - Comment index (0-based)
 * @returns {Promise<boolean>} - true if pasted, false if failed
 */
async function pasteReplyOnPage(page, replyText, index) {
  try {
    // Find all "Reply" buttons under comments
    const replyButtons = await page.$$('div[role="button"] span');
    const targetButtons = [];

    for (const btn of replyButtons) {
      const text = await page.evaluate((el) => el.textContent, btn);
      if (text && (text === 'Reply' || text === 'Phản hồi' || text === 'Trả lời')) {
        targetButtons.push(btn);
      }
    }

    if (index >= targetButtons.length) {
      logger.warn(AGENT, `Reply button #${index + 1} not found, trying alternative...`);
      const inputs = await page.$$('div[contenteditable="true"][role="textbox"]');
      if (inputs.length > 0) {
        const inputBox = inputs[inputs.length - 1];
        await inputBox.click();
        await sleep(500);
        await inputBox.type(replyText, { delay: 30 });
        return true;
      }
      return false;
    }

    // Click the Reply button to open the reply input
    await targetButtons[index].click();
    await sleep(1000);

    // Find the newly opened reply input box
    const replyInputs = await page.$$('div[contenteditable="true"][role="textbox"]');
    if (replyInputs.length === 0) {
      logger.error(AGENT, 'Could not find reply input box');
      return false;
    }

    // Use the last (most recently appeared) textbox
    const replyInput = replyInputs[replyInputs.length - 1];
    await replyInput.click();
    await sleep(300);

    // Type the reply character by character with a small delay
    await replyInput.type(replyText, { delay: 25 });

    logger.success(AGENT, 'Reply pasted into input box');
    logger.warn(AGENT, '⚠️  User must manually click "Post" / "Đăng" to submit');

    return true;
  } catch (error) {
    logger.error(AGENT, `Failed to paste reply: ${error.message}`);
    return false;
  }
}

/**
 * Run the paste flow for all replies sequentially — auto-paste, no confirmation.
 *
 * @param {Array<{comment: string, reply: string, index: number}>} replies
 * @param {import('puppeteer-core').Page} page - The browser page
 * @param {Function} onBeforePaste - Callback to enforce rate delay
 */
export async function pasteReplies(replies, page, onBeforePaste) {
  logger.divider();
  logger.info(AGENT, `Starting auto-paste flow for ${replies.length} replies`);
  logger.divider();

  for (let i = 0; i < replies.length; i++) {
    const { comment, reply, index } = replies[i];

    logger.comment(i, comment);
    logger.reply(reply);

    // Enforce rate limit delay before pasting
    if (onBeforePaste) {
      await onBeforePaste();
    }

    const success = await pasteReplyOnPage(page, reply, index);
    if (success) {
      logger.success(AGENT, `Reply #${i + 1} pasted successfully`);
    } else {
      logger.error(AGENT, `Reply #${i + 1} failed to paste, moving on`);
    }
  }

  logger.divider();
  logger.success(AGENT, 'Auto-paste flow completed');
}
