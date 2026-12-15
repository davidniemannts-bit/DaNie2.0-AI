# DaNie AI

A modern guest-first AI chat interface. No Supabase account or chat database is required. Guest conversations exist only in the current browser session and are not saved.

## AI providers

The Cloudflare Worker in `worker/index.js` supports two server-side providers:

- **OpenAI** (default): uses the OpenAI Responses API.
- **Claude**: uses the Anthropic Messages API. This is the developer API, not an embedded login to claude.ai.

The chat header includes a provider selector for **Claude** or **ChatGPT / OpenAI**. The frontend sends `{ "provider": "claude" | "openai", "messages": [...] }` to the Worker and receives `{ "reply": "..." }`. The API key remains on the server. A GET request to the Worker URL returns a small health-check response.

## Setup

A parent/guardian or authorized adult must manage the provider developer account, API key and billing. Do not share API keys in chat, commit them to GitHub, or place them in `index.html` or `config.js`. API access and billing are separate from consumer ChatGPT or Claude subscriptions.

1. Deploy the Worker with Cloudflare Workers. The entry point is `worker/index.js`; `wrangler.toml` is included.
2. In `config.js`, replace the placeholder `AI_ENDPOINT` with the deployed Worker URL ending in `.workers.dev`.
3. Add the secret for the provider(s) you want to use:
   - `OPENAI_API_KEY` for ChatGPT / OpenAI.
   - `ANTHROPIC_API_KEY` for Claude.
4. Select Claude or ChatGPT / OpenAI directly in the chat header. Optional model overrides are `OPENAI_MODEL` or `ANTHROPIC_MODEL`.
5. Deploy or redeploy the Worker and publish/reload the website.

For example, the adult managing the Cloudflare deployment can run:

```bash
npx wrangler secret put OPENAI_API_KEY
# OR, when using Claude:
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler deploy
```

If no provider is sent by the frontend, the Worker falls back to `AI_PROVIDER` and then OpenAI.

## Important

- A ChatGPT subscription does not automatically provide OpenAI API access or API credits. Claude consumer subscriptions likewise are not the Claude API.
- Keep provider keys only in the Worker secret store.
- The Worker endpoint is publicly reachable. Before sharing the app widely, add request rate limiting and usage limits to prevent unexpected API charges.
- Guest chat history is not persisted. Refreshing or closing the page clears the conversation.
- No Supabase configuration is needed.

## Features

- Modern responsive chat interface
- Guest access without registration
- No Supabase dependency
- No saved chat history
- OpenAI and Claude API support through a server-side Worker
- Provider keys kept out of public frontend code
