import logger from '../utils/logger.js';
import { crawl } from './crawlAgent.js';
import { filterComments } from './filterAgent.js';
import { generateReplies } from './replyAgent.js';
import { enforceDelay } from './rateAgent.js';
import { pasteReplies } from './pasteAgent.js';

const AGENT = 'Orchestrator';

/**
 * Main orchestration flow:
 * 1. Crawl comments from a Facebook post
 * 2. Filter and clean comments
 * 3. Generate replies in parallel
 * 4. Paste replies sequentially with user confirmation
 *
 * @param {string} postUrl - The Facebook post URL
 * @param {string} chromeProfilePath - Path to Chrome user data directory
 */
export async function run(postUrl, chromeProfilePath) {
  logger.divider();
  logger.info(AGENT, 'Starting FB Auto Reply Tool');
  logger.info(AGENT, `Post URL: ${postUrl}`);
  logger.divider();

  let browser = null;

  try {
    // Step 1: Crawl comments
    logger.info(AGENT, 'Step 1 → Crawl Agent: Extracting comments...');
    const { comments: rawComments, browser: br, page } = await crawl(postUrl, chromeProfilePath);
    browser = br;

    if (rawComments.length === 0) {
      logger.warn(AGENT, 'No comments found. Exiting.');
      await browser.close();
      return;
    }

    // Step 2: Filter comments
    logger.info(AGENT, 'Step 2 → Filter Agent: Cleaning comments...');
    const cleanComments = filterComments(rawComments);

    if (cleanComments.length === 0) {
      logger.warn(AGENT, 'No valid comments after filtering. Exiting.');
      await browser.close();
      return;
    }

    // Step 3: Generate replies in parallel
    logger.info(AGENT, 'Step 3 → Reply Agents: Generating replies in parallel...');
    const replies = await generateReplies(cleanComments);

    // Step 4: Sequential paste with rate control
    logger.info(AGENT, 'Step 4 → Paste Agent: Starting paste flow...');
    await pasteReplies(replies, page, enforceDelay);

    // Done
    logger.divider();
    logger.success(AGENT, 'All done! Closing browser...');
    await browser.close();
  } catch (error) {
    logger.error(AGENT, `Fatal error: ${error.message}`);
    if (browser) {
      await browser.close();
    }
    process.exit(1);
  }
}
