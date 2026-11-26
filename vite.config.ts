import path from "path";
import { fileURLToPath } from "url";
import type { IncomingMessage, ServerResponse } from "http";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import chatHandler from "./netlify/functions/chat.mts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serves the Netlify function at /api/chat during `npm run dev` / `npm run preview`,
// so local runs use the same backend as production and the key stays server-side.
async function apiChat(req: IncomingMessage, res: ServerResponse) {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  const response = await chatHandler(
    new Request("http://localhost/api/chat", {
      method: req.method,
      headers: { "Content-Type": "application/json" },
      body: req.method === "POST" ? Buffer.concat(chunks) : undefined,
    }),
  );
  res.statusCode = response.status;
  response.headers.forEach((value, key) => res.setHeader(key, value));
  res.end(await response.text());
}

function localApi(): Plugin {
  return {
    name: "local-api",
    configureServer: (server) => { server.middlewares.use("/api/chat", apiChat); },
    configurePreviewServer: (server) => { server.middlewares.use("/api/chat", apiChat); },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load server-only vars (AI_API_KEY etc.) from .env into the dev server process; they are not bundled.
  for (const [k, v] of Object.entries(loadEnv(mode, __dirname, "AI_"))) process.env[k] ??= v;

  return {
    plugins: [react(), tailwindcss(), viteSingleFile(), localApi()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
      },
    },
  };
});
