# FB Auto Reply Tool

A personal demo tool built with a **multi-agent architecture** that extracts comments from a Facebook post and generates personalized **Tet 2026** replies using OpenAI. Replies are processed concurrently and require **human confirmation** before pasting — the tool never auto-submits.

## Architecture

```
            ┌─────────────────────┐
            │  Orchestrator Agent │
            └─────────┬───────────┘
                      │
       ┌──────────────┼──────────────┐
       │              │              │
  ┌────────┐   ┌──────────┐   ┌──────────┐
  │ Crawl  │   │  Filter  │   │   Rate   │
  │ Agent  │   │  Agent   │   │  Agent   │
  └────────┘   └──────────┘   └──────────┘
                      │
             ┌────────┴────────┐
             │  Reply Agents   │ (max 3 parallel)
             └────────┬────────┘
                      │
              ┌───────────────┐
              │  Paste Agent  │
              └───────────────┘
```

### Agents

| Agent | Role |
|-------|------|
| **Orchestrator** | Controls the full flow and coordinates all agents |
| **Crawl Agent** | Opens Chrome with a logged-in profile and extracts raw comments |
| **Filter Agent** | Removes empty, emoji-only, duplicate, and short comments (max 5) |
| **Reply Agents** | Generate AI replies in parallel (max 3 concurrent OpenAI calls) |
| **Rate Agent** | Enforces random 15–40s delay between paste actions |
| **Paste Agent** | Shows each reply for user confirmation, then pastes into the reply box |

## Tech Stack

- **Node.js** (ES Modules)
- **Puppeteer Core** — Chrome automation with a persistent profile
- **OpenAI API** — AI-powered reply generation (default: `gpt-4o-mini`)
- **p-queue** — Concurrency control (max 3 parallel workers)
- **Chalk** — Colored terminal output

## Prerequisites

- Node.js 18+
- Google Chrome installed
- An OpenAI API key
- A Chrome profile already logged into Facebook

## Quick Start

```bash
# 1. Install dependencies
cd fb-reply-tool
npm install

# 2. Create your .env from the template
cp .env.example .env

# 3. Edit .env with your values
#    - OPENAI_API_KEY=sk-...
#    - FB_POST_URL=https://www.facebook.com/...
#    - CHROME_PROFILE_PATH=/Users/you/Library/Application Support/Google/Chrome/Default

# 4. Close Chrome, then run
npm start
```

### Finding your Chrome profile path

| OS | Path |
|----|------|
| macOS | `~/Library/Application Support/Google/Chrome/Default` |
| Windows | `C:\Users\<you>\AppData\Local\Google\Chrome\User Data` |
| Linux | `~/.config/google-chrome/Default` |

> **Important**: Close Chrome before running the tool. Puppeteer cannot connect to a profile that is already in use.

## How It Works

1. Chrome opens with your logged-in profile
2. The tool navigates to the target Facebook post
3. Comments are extracted and filtered (max 5)
4. AI generates personalized Tet replies in parallel (max 3 concurrent)
5. For each reply, you are prompted:
   ```
   [Enter] Paste  |  [S] Skip  |  [Q] Quit
   ```
6. If you press Enter, the reply is typed into the reply box
7. **You manually click "Post"** — the tool never auto-submits

## Safety

- Max **5** comments processed per run
- Max **3** concurrent API calls
- Random **15–40 second** delay between pastes
- **Manual confirmation** required for every reply
- Chrome runs in **visible mode** (not headless)
- The tool **never** clicks the Post button
- No bulk execution

## Project Structure

```
fb-reply-tool/
├── agents/
│   ├── orchestrator.js    # Main flow controller
│   ├── crawlAgent.js      # Chrome + comment extraction
│   ├── filterAgent.js     # Comment cleaning & dedup
│   ├── replyAgent.js      # Parallel AI reply generation
│   ├── pasteAgent.js      # Reply confirmation & paste
│   └── rateAgent.js       # Delay enforcement
├── utils/
│   ├── logger.js          # Colored console output
│   └── delay.js           # Sleep & random delay helpers
├── index.js               # Entry point
├── package.json
├── .env.example
└── README.md
```

## License

Personal demo — not intended for production or bulk use.
