import logger from '../utils/logger.js';
import { randomDelay } from '../utils/delay.js';

const AGENT = 'RateAgent';
const MIN_DELAY_MS = 3000;
const MAX_DELAY_MS = 5000;

/**
 * Enforce a random delay (15–40 seconds) before the next paste action.
 */
export async function enforceDelay() {
  const delayMs =
    Math.floor(Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS + 1)) + MIN_DELAY_MS;
  const delaySec = (delayMs / 1000).toFixed(1);

  logger.info(AGENT, `Waiting ${delaySec}s before next paste...`);
  await randomDelay(MIN_DELAY_MS, MAX_DELAY_MS);
  logger.success(AGENT, 'Delay complete, ready for next action');
}
