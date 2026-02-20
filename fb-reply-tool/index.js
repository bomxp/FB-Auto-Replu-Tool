import 'dotenv/config';
import { run } from './agents/orchestrator.js';
import logger from './utils/logger.js';

const POST_URL = process.env.FB_POST_URL;
const CHROME_PROFILE = process.env.CHROME_PROFILE_PATH;

if (!POST_URL) {
  logger.error('Main', 'Missing FB_POST_URL in .env file');
  process.exit(1);
}

if (!CHROME_PROFILE) {
  logger.error('Main', 'Missing CHROME_PROFILE_PATH in .env file');
  process.exit(1);
}

if (!process.env.OPENAI_API_KEY) {
  logger.error('Main', 'Missing OPENAI_API_KEY in .env file');
  process.exit(1);
}

run(POST_URL, CHROME_PROFILE);
