// Backend for the AI features: the browser posts chat messages here and this function
// adds the secret key and forwards them to the AI provider, so the key never reaches visitors.
// Runs as a Netlify Function in production and inside `npm run dev` locally (see vite.config.ts).
// Config (server-only, never prefix with VITE_): AI_API_KEY (required), AI_API_URL, AI_MODEL.

const DEFAULT_URL = 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';
const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
export const MAX_MESSAGES = 50;
export const MAX_CHARS = 100_000;
export const MAX_TOKENS = 4000;

const error = (message: string, status: number) => Response.json({ error: { message } }, { status });

type Message = { role: string; content: string };

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return error('Use POST', 405);

  const key = process.env.AI_API_KEY;
  if (!key) return error('Server is missing AI_API_KEY', 500);

  let body: { messages?: unknown; max_tokens?: unknown; temperature?: unknown };
  try {
    body = await req.json();
  } catch {
    return error('Invalid JSON', 400);
  }

  // Only forward what the app needs. Model and limits are fixed server-side so
  // visitors can't use this endpoint as a free general-purpose AI proxy.
  const messages = body?.messages;
  const valid = Array.isArray(messages) && messages.length > 0 && messages.length <= MAX_MESSAGES &&
    messages.every((m): m is Message => !!m && typeof m.role === 'string' && typeof m.content === 'string');
  if (!valid || JSON.stringify(messages).length > MAX_CHARS) return error('Invalid messages', 400);

  let upstream: Response;
  try {
    upstream = await fetch(process.env.AI_API_URL || DEFAULT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: process.env.AI_MODEL || DEFAULT_MODEL,
        messages: (messages as Message[]).map(({ role, content }) => ({ role, content })),
        temperature: typeof body.temperature === 'number' ? body.temperature : 0.7,
        max_tokens: Math.min(Number(body.max_tokens) || 2000, MAX_TOKENS),
      }),
    });
  } catch {
    return error('Could not reach the AI provider', 502);
  }

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const retryAfter = upstream.headers.get('retry-after');
  if (retryAfter) headers['Retry-After'] = retryAfter;
  return new Response(await upstream.text(), { status: upstream.status, headers });
}

export const config = { path: '/api/chat' };
