import puppeteer from 'puppeteer-core';
import logger from '../utils/logger.js';
import { randomDelay, sleep } from '../utils/delay.js';

const AGENT = 'CrawlAgent';

/**
 * Find the Chrome executable path based on the current platform.
 */
function findChromePath() {
  switch (process.platform) {
    case 'darwin':
      return '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    case 'win32':
      return 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
    default:
      return '/usr/bin/google-chrome';
  }
}

/**
 * Launch Chrome with a persistent user profile and extract comments from a Facebook post.
 *
 * @param {string} postUrl - The Facebook post URL to crawl.
 * @param {string} chromeProfilePath - Path to the Chrome user data directory.
 * @returns {Promise<string[]>} - Array of raw comment strings.
 */
export async function crawl(postUrl, chromeProfilePath) {
  logger.info(AGENT, 'Launching Chrome with persistent profile...');

  const browser = await puppeteer.launch({
    headless: false,
    executablePath: findChromePath(),
    userDataDir: chromeProfilePath,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-blink-features=AutomationControlled',
    ],
    defaultViewport: null,
  });

  const page = await browser.newPage();

  try {
    logger.info(AGENT, `Navigating to post: ${postUrl}`);
    await page.goto(postUrl, { waitUntil: 'networkidle2', timeout: 60000 });

    // Wait a moment for comments to render
    await sleep(3000);

    // Scroll down a few times to load more comments
    for (let i = 0; i < 3; i++) {
      logger.info(AGENT, `Scrolling (${i + 1}/3)...`);
      await page.evaluate(() => window.scrollBy(0, 800));
      await randomDelay(1500, 3000);
    }

    // Try to click "View more comments" links if present
    try {
      const moreCommentsButtons = await page.$$('span.x78zum5 span[dir="auto"]');
      for (const btn of moreCommentsButtons) {
        const text = await page.evaluate((el) => el.textContent, btn);
        if (text && (text.includes('comment') || text.includes('bình luận'))) {
          await btn.click();
          await sleep(2000);
          break;
        }
      }
    } catch {
      // No "view more comments" button found, continue
    }

    await sleep(2000);

    // Extract comments — Facebook wraps comment text in div[dir="auto"] inside comment containers
    const comments = await page.evaluate(() => {
      const commentElements = document.querySelectorAll(
        'div[role="article"] div.xdj266r div[dir="auto"][style]'
      );
      const results = [];
      for (const el of commentElements) {
        const text = el.innerText?.trim();
        if (text && text.length > 0) {
          results.push(text);
        }
      }
      return results;
    });

    logger.success(AGENT, `Extracted ${comments.length} raw comments`);
    return { comments, browser, page };
  } catch (error) {
    logger.error(AGENT, `Error during crawl: ${error.message}`);
    await browser.close();
    throw error;
  }
}
