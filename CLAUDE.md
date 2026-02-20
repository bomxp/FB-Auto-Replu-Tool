FB Auto Reply Tool – Multi-Agent Architecture
1. Objective

Build a personal demo tool that:

Extracts comments from a Facebook post

Uses multiple agents to process comments concurrently

Generates personalized Tet 2026 replies

Requires human confirmation before pasting replies

Avoids bulk automation

2. Architecture Overview
                ┌─────────────────────┐
                │  Orchestrator Agent │
                └─────────┬───────────┘
                          │
         ┌────────────────┼────────────────┐
         │                │                │
 ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
 │ Crawl Agent  │  │ Filter Agent │  │ Rate Agent   │
 └──────────────┘  └──────────────┘  └──────────────┘
                          │
                 ┌────────┴────────┐
                 │  Reply Agents   │ (parallel workers)
                 └────────┬────────┘
                          │
                  ┌───────────────┐
                  │ Paste Agent   │
                  └───────────────┘

3. Agent Responsibilities
3.1 Orchestrator Agent

Controls flow

Limits to max 5 comments

Assigns comments to Reply Agents

Collects responses

Sends to Paste Agent sequentially

3.2 Crawl Agent

Launch persistent Chrome profile

Load post

Scroll safely

Extract raw comments

Return comment list

Constraints:

headless: false

no auto posting

random delay

3.3 Filter Agent

Remove:

Empty comments

Only emoji

Duplicates

Very short comments

Limit to 5 comments

Return clean list

3.4 Reply Agents (Parallel Workers)

Each worker:

Takes 1 comment

Calls OpenAI API

Generates reply

System prompt:
You are the author of a Facebook post about Tet 2026.
Reply warmly in Vietnamese.
Keep it short.
Avoid repetitive structures.
Occasionally use emoji 🎉✨🌸.

Concurrency limit:

Max 3 parallel calls

Avoid API burst

3.5 Rate Control Agent

Enforces delay before paste

Random 15–40 seconds

Prevents burst interaction

3.6 Paste Agent

For each reply:

Print comment

Print reply

Ask for confirmation:
[Enter] Paste
[S] Skip
[Q] Quit
If Enter:

Focus input

Paste text

STOP

User manually clicks Post

Never auto-click Post.

4. Concurrency Strategy

Use:

Promise pool (max 3)

Or worker queue pattern

Pseudo:

const queue = new PQueue({ concurrency: 3 });


Each comment assigned to queue worker.

5. Project Structure
fb-reply-tool/
│
├── agents/
│   ├── orchestrator.js
│   ├── crawlAgent.js
│   ├── filterAgent.js
│   ├── replyAgent.js
│   ├── pasteAgent.js
│   └── rateAgent.js
│
├── utils/
│   ├── logger.js
│   ├── delay.js
│
├── index.js
├── package.json
├── .env.example
└── README.md

6. Safety Requirements

Max comments = 5

Max concurrency = 3

Random delay before paste

Manual confirmation required

No headless mode

No auto post

No bulk execution

7. Execution Flow
1. Orchestrator start
2. Crawl Agent fetch comments
3. Filter Agent clean comments
4. Orchestrator create reply tasks
5. Reply Agents process in parallel
6. Orchestrator collect replies
7. Sequential paste with Rate Agent control
8. Exit cleanly

8. Success Criteria

Tool must:

Work on a logged-in Chrome profile

Extract comments

Generate varied Tet replies

Process replies in parallel

Wait for user before paste

Never auto-submit

9. Deliverables Required from Claude

Claude must generate:

Modular code

Clear agent separation

Working concurrency control

README with setup

Setup instructions