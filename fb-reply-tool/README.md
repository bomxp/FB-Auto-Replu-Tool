# FB Auto Reply Tool

A multi-agent demo tool that extracts Facebook post comments and generates personalized Tet 2026 replies using AI.

## Architecture

```
         ┌─────────────────────┐
         │  Orchestrator Agent │
         └─────────┬───────────┘
                   │
    ┌──────────────┼──────────────┐
    │              │              │
┌────────┐  ┌──────────┐  ┌──────────┐
│ Crawl  │  │  Filter  │  │   Rate   │
│ Agent  │  │  Agent   │  │  Agent   │
└────────┘  └──────────┘  └──────────┘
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
| **Orchestrator** | Controls the full flow, coordinates all agents |
| **Crawl Agent** | Opens Chrome, navigates to the post, extracts raw comments |
| **Filter Agent** | Removes empty, emoji-only, duplicate, and short comments (max 5) |
| **Reply Agents** | Generate AI replies in parallel (max 3 concurrent OpenAI calls) |
| **Rate Agent** | Enforces random 15–40s delay between paste actions |
| **Paste Agent** | Shows each reply for confirmation, pastes into the reply box |

## Prerequisites

- **Node.js** 18+
- **Google Chrome** installed
- An **OpenAI API key**
- A **Chrome profile** that is already logged into Facebook

## Setup

1. Clone the repo and install dependencies:

```bash
cd fb-reply-tool
npm install
```

2. Create your `.env` file from the template:

```bash
cp .env.example .env
```

3. Edit `.env` with your values:

```
OPENAI_API_KEY=sk-your-key-here
FB_POST_URL=https://www.facebook.com/your-post-url
CHROME_PROFILE_PATH=/Users/you/Library/Application Support/Google/Chrome/Default
```

### Finding your Chrome profile path

- **macOS**: `~/Library/Application Support/Google/Chrome/Default`
- **Windows**: `C:\Users\<you>\AppData\Local\Google\Chrome\User Data`
- **Linux**: `~/.config/google-chrome/Default`

> **Important**: Close Chrome before running the tool. Puppeteer cannot connect to a profile that is already in use.

## Usage

```bash
npm start
```

### What happens

1. Chrome opens with your logged-in profile
2. The tool navigates to the Facebook post
3. Comments are extracted and filtered (max 5)
4. AI generates personalized Tet replies (max 3 in parallel)
5. For each reply, you see:
   - The original comment
   - The generated reply
   - A prompt: `[Enter] Paste | [S] Skip | [Q] Quit`
6. If you press Enter, the reply is typed into the reply box
7. **You must manually click "Post"** — the tool never auto-submits

## Safety Features

- Max 5 comments processed per run
- Max 3 concurrent API calls
- Random 15–40 second delay between pastes
- Manual confirmation required for every reply
- Chrome runs in visible mode (not headless)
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
