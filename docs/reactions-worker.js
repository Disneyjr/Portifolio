/**
 * Cloudflare Worker para contagem de reações do blog (sem login).
 *
 * Requisito: vincular um KV Namespace chamado `BLOG_REACTIONS` ao Worker.
 * Rotas:
 *   GET  /?slug=/blog/meu-post/   -> { counts: { useful, like, rocket } }
 *   POST / { slug, reaction, delta } -> { counts: { useful, like, rocket } }
 */

const ALLOWED_REACTIONS = new Set(["useful", "like", "rocket"]);

const ALLOWED_ORIGINS = [
  "https://disneyjr.github.io",
  "https://Disneyjr.github.io",
  "http://localhost:1313",
  "http://127.0.0.1:1313",
];

function corsHeaders(request) {
  const origin = request.headers.get("Origin") || "";
  const allowOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json; charset=utf-8",
  };
}

function emptyCounts() {
  return { useful: 0, like: 0, rocket: 0 };
}

export default {
  async fetch(request, env) {
    const headers = corsHeaders(request);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    const url = new URL(request.url);

    if (request.method === "GET") {
      const slug = (url.searchParams.get("slug") || "").trim();
      if (!slug) {
        return new Response(JSON.stringify({ error: "Missing slug" }), { status: 400, headers });
      }
      const raw = await env.BLOG_REACTIONS.get(`post:${slug}`);
      const counts = raw ? { ...emptyCounts(), ...JSON.parse(raw) } : emptyCounts();
      return new Response(JSON.stringify({ counts }), { status: 200, headers });
    }

    if (request.method === "POST") {
      let body;
      try {
        body = await request.json();
      } catch {
        return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400, headers });
      }

      const slug = typeof body.slug === "string" ? body.slug.trim() : "";
      const reaction = typeof body.reaction === "string" ? body.reaction.trim() : "";
      const delta = body.delta === -1 ? -1 : 1;

      if (!slug || !ALLOWED_REACTIONS.has(reaction)) {
        return new Response(JSON.stringify({ error: "Invalid slug or reaction" }), { status: 400, headers });
      }

      const key = `post:${slug}`;
      const raw = await env.BLOG_REACTIONS.get(key);
      const counts = raw ? { ...emptyCounts(), ...JSON.parse(raw) } : emptyCounts();

      counts[reaction] = Math.max(0, (Number(counts[reaction]) || 0) + delta);
      await env.BLOG_REACTIONS.put(key, JSON.stringify(counts));

      return new Response(JSON.stringify({ counts }), { status: 200, headers });
    }

    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers });
  },
};
