# boAt Customer Service AI Agent — ElevenLabs Conversational AI

A fully configured AI voice agent for **boAt** (India's #1 audio & wearables brand) customer support, built using the [ElevenLabs Conversational AI SDK](https://elevenlabs.io/docs/conversational-ai).

## What This Does

Runs a single script (`create-agent.js`) that:

1. **Uploads a Knowledge Base** — boAt product catalog, shipping policies, return/warranty policies, troubleshooting guides, and contact info.
2. **Creates a Conversational AI Agent** with:
   - **System Prompt** — friendly, casual support persona tuned for boAt's young (18-30) customer base
   - **RAG** — retrieval-augmented generation over the knowledge base for accurate answers
   - **Voice** — George (friendly male) via `eleven_flash_v2`
   - **LLM** — Gemini 2.0 Flash
   - **Evaluation Criteria** — 5 post-call quality checks (issue resolution, accuracy, order ID collection, troubleshooting-first approach, tone)
   - **Data Collection** — automatically extracts order ID, issue category, product mentioned, and resolution status from conversations
   - **Widget Config** — branded dark theme with transcript, ready to embed
   - **Call Limits** — 5 concurrent calls, 100/day, 10 min max duration

## Setup

### Prerequisites

- Node.js 18+
- An [ElevenLabs](https://elevenlabs.io) account with API access

### Install

```bash
npm install
```

### Configure

Copy the example env file and add your API key:

```bash
cp .env.example .env
```

Edit `.env` and paste your ElevenLabs API key:

```
ELEVENLABS_API_KEY=sk_your_key_here
```

### Run

```bash
node create-agent.js
```

This will output the **Agent ID** and a link to the ElevenLabs dashboard where you can test and manage the agent.

## Knowledge Base

The knowledge base is embedded directly in `create-agent.js` and covers:

- Product lines (Airdopes, Rockerz, Wave, Stone, cables & chargers)
- Shipping & delivery timelines
- Returns & replacement policy (7-day window)
- Warranty terms (1 year earbuds/headphones, 6 months cables)
- Payment methods (UPI, cards, COD, EMI)
- Common troubleshooting (pairing issues, charging, sound quality)
- Contact channels

## Agent Configuration

| Setting | Value |
|---------|-------|
| LLM | Gemini 2.0 Flash |
| Temperature | 0.7 |
| Max Tokens | 300 |
| Voice | George (`JBFqnCBsd6RMkjVDRZzb`) |
| TTS Model | `eleven_flash_v2` |
| Max Call Duration | 10 minutes |
| Concurrency | 5 simultaneous calls |
| Daily Limit | 100 calls |

## Evaluation Criteria

After each call, the agent is evaluated on:

1. **Issue Resolved** — Did the agent resolve the issue or provide a clear next step?
2. **Accurate Information** — Was info consistent with boAt's documented policies?
3. **Collected Order ID** — For order-specific queries, was the order ID requested?
4. **Troubleshooting Before Escalation** — Were basic fixes attempted before warranty claims?
5. **Friendly & Professional Tone** — Was the tone casual yet professional?

## Tech Stack

- [ElevenLabs Conversational AI SDK](https://www.npmjs.com/package/@elevenlabs/elevenlabs-js) (`@elevenlabs/elevenlabs-js`)
- Node.js (ES Modules)
- dotenv for environment config

## License

ISC
