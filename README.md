# DaNie AI

A modern guest-first AI chat interface powered by the OpenAI API. No Supabase account or chat database is required. Guest conversations exist only in the current browser session and are not saved.

## OpenAI connection (required for live AI replies)

The repository includes a Cloudflare Worker proxy in `worker/index.js`. It sends chat messages to OpenAI's Responses API. The OpenAI API key stays on the server and must never be placed in `index.html` or `config.js`.

1. Have a parent/guardian or authorized adult manage the OpenAI API account, API key and billing. ChatGPT subscriptions and API usage are billed separately.
2. Deploy this repository's Worker using Cloudflare Workers. The Worker entry point is `worker/index.js`; `wrangler.toml` is included.
3. In the Worker settings, add a secret named `OPENAI_API_KEY` containing the API key. Do not commit the key to GitHub.
4. Copy the deployed Worker URL (it ends in `.workers.dev`).
5. Edit `config.js` and replace `https://YOUR-WORKER-NAME.YOUR-SUBDOMAIN.workers.dev` with that exact Worker URL.
6. Redeploy or reload the website.

The browser sends `{ "messages": [...] }` to the Worker. The Worker returns `{ "reply": "..." }`.

## Important

- A ChatGPT Plus/Free subscription does not automatically provide API access or API credits. API usage is billed separately by OpenAI.
- Keep the API key only in the Worker secret store.
- The Worker endpoint is publicly reachable. Before sharing the app widely, add request rate limiting and usage limits to prevent unexpected API charges.
- Guest chat history is not persisted. Refreshing or closing the page clears the conversation.
- No Supabase configuration is needed.

## Deploying the Worker

Install Wrangler and authenticate with the Cloudflare account that will host the Worker, then from the repository root run:

```bash
npx wrangler secret put OPENAI_API_KEY
npx wrangler deploy
```

After deployment, set `AI_ENDPOINT` in `config.js` to the Worker URL and publish the updated site.

## Features

- Modern responsive chat interface
- Guest access without registration
- No Supabase dependency
- No saved chat history
- OpenAI Responses API integration through a server-side Worker
- API key kept out of public frontend code
