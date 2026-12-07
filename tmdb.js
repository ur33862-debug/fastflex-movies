// Vercel serverless function. TMDB credentials stay server-side.
// Prefer the v4 Read Access Token (Bearer); fall back to the v3 API key.
const ALLOWED_PARAMS = new Set([
  "language", "page", "query", "include_adult", "with_genres",
  "primary_release_year", "first_air_date_year", "append_to_response",
  "sort_by", "year", "region", "include_video"
]);

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const readToken = process.env.TMDB_READ_ACCESS_TOKEN;
  const apiKey = process.env.TMDB_API_KEY;
  if (!readToken && !apiKey) {
    return res.status(503).json({ error: "TMDB is not configured. Add TMDB_READ_ACCESS_TOKEN or TMDB_API_KEY to the hosting environment variables." });
  }

  const path = String(req.query.path || "");
  const validPath = /^\/(trending\/(all\/week)|movie\/popular|tv\/popular|search\/(multi|tv)|discover\/(movie|tv)|(?:movie|tv)\/\d+)$/.test(path);
  if (!validPath) return res.status(400).json({ error: "Unsupported catalog endpoint" });

  const url = new URL(`https://api.themoviedb.org/3${path}`);
  for (const [name, value] of Object.entries(req.query)) {
    if (name !== "path" && ALLOWED_PARAMS.has(name) && typeof value === "string") {
      url.searchParams.set(name, value.slice(0, 300));
    }
  }
  const headers = { Accept: "application/json" };
  if (readToken) headers.Authorization = `Bearer ${readToken}`;
  else url.searchParams.set("api_key", apiKey);

  try {
    const upstream = await fetch(url.toString(), { headers });
    const body = await upstream.json();
    return res.status(upstream.status).json(body);
  } catch {
    return res.status(502).json({ error: "Could not reach TMDB. Please try again." });
  }
};
