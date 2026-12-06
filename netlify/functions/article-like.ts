import {
  consumeRateLimit,
  getClientAddress,
  getSlug,
  getSql,
  hashVisitor,
  isAnonymousToken,
  jsonResponse,
  methodNotAllowed,
  parseBody,
  type Handler,
} from "../lib/analytics";

export const handler: Handler = async (event) => {
  if (event.httpMethod !== "POST") return methodNotAllowed("POST");
  const slug = getSlug(event);
  const body = parseBody(event);
  if (!slug || !isAnonymousToken(body?.visitorToken)) {
    return jsonResponse(400, { error: "invalid_request" });
  }

  try {
    const sql = getSql();
    const address = getClientAddress(event);
    const ipHash = hashVisitor(`rate:${address}`);
    if (!await consumeRateLimit(sql, ipHash, "like", 30)) {
      return jsonResponse(429, { error: "rate_limited" });
    }

    const visitorHash = hashVisitor(`like:${body.visitorToken}`);
    const rows = await sql`SELECT * FROM toggle_article_like(${slug}, ${visitorHash})`;
    return jsonResponse(200, {
      liked: Boolean(rows[0]?.liked),
      likes: Number(rows[0]?.like_count ?? 0),
    });
  } catch (error) {
    console.error("Article like update failed.", error);
    return jsonResponse(500, { error: "analytics_unavailable" });
  }
};
