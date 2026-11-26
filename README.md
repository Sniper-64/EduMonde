# EduMonde × ATLAS AI

AI student-orientation prototype built for a hackathon. Students answer a short questionnaire, then ATLAS (an AI advisor, Google Gemini by default) builds a profile, recommends EduMonde programs, and chats about them, optionally pulling context from DuckDuckGo.

Stack: React 19, Vite 7, Tailwind CSS 4, TypeScript, one Netlify Function as the backend.

## Run it

```bash
npm install
cp .env.example .env   # then set AI_API_KEY (free Gemini key: https://aistudio.google.com/apikey)
npm run dev
```

Open http://localhost:5173. `npm run dev` also runs the backend at `/api/chat`.

`npm test` runs the backend tests.

## How the API key stays secret

```
Browser  ──►  /api/chat (netlify/functions/chat.mts)  ──►  AI provider
(no key)       adds AI_API_KEY on the server
```

The browser never talks to the AI provider directly. Only the backend function reads `AI_API_KEY`, and because the name has no `VITE_` prefix, Vite never copies it into the built website. The function also fixes the model and caps message size and `max_tokens`, so the endpoint can't be used as a general-purpose free AI proxy.

## Deploy to Netlify

1. Push this repo to GitHub.
2. In Netlify: **Add new site → Import an existing project →** pick the repo. `netlify.toml` already sets the build command and output folder.
3. **Site configuration → Environment variables**, add:

   | Name | Value |
   |---|---|
   | `AI_API_KEY` | your key (secret) |
   | `AI_API_URL` | optional, defaults to Gemini |
   | `AI_MODEL` | optional, defaults to `gemini-3.5-flash-lite` |
   | `VITE_AI_PROVIDER_NAME` | optional label shown in the UI |

   Never add a `VITE_`-prefixed key variable: anything starting with `VITE_` is published in the page.
4. Deploy. Check with F12 → Network: the app only calls `/api/chat` and no key appears anywhere.

Drag-and-drop deploys of `dist/` don't include the function, so the AI features need the GitHub-connected deploy.

## Switching AI provider

Any OpenAI-compatible chat completions API works: set `AI_API_URL`, `AI_MODEL` and `AI_API_KEY`. `.env.example` lists URLs for Gemini, Groq, Cerebras and OpenRouter, which all have free tiers. Model ids change over time, so check the provider's model list if you get a "model not found" error.

## Project layout

```
src/
  components/      UI screens (welcome, questionnaire, auth, results, catalog)
  data/            questions and course catalog
  services/ai.ts   calls /api/chat + DuckDuckGo search
netlify/functions/
  chat.mts         backend: holds the API key, forwards chat requests
tests/             backend tests (node:test)
docs/
  pitch/           pitch deck (pptx/pdf), business model canvas, persona
  mockups/         early static HTML mockups of key screens
media/             demo videos (not committed, see .gitignore)
```

## Notes

- Free AI tiers allow only a few requests per minute and one result needs about 12 calls, so the app waits and retries on rate limits. A full result can take 1–3 minutes on a free key.
- Anyone using the deployed site uses your AI quota. On a free tier that means "busy" responses when it runs out, not charges.
- Sign in / sign up screens are UI only; there are no real accounts or database yet.
- DuckDuckGo's Instant Answer API only returns summaries for well-known topics, so web research is best-effort.

## Team

Created by:
- El Habib El Hajjri
- Yassine Aroua
- Elyess Louati
- Yassine Bouhrira
- Iyed Hmida

Maintained by **Yassine Aroua**.
