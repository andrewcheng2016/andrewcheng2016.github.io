import {
  consumeRateLimit,
  getClientAddress,
  getSlug,
  getSql,
  hashVisitor,
  jsonResponse,
  methodNotAllowed,
  parseBody,
  type Handler,
} from "../lib/analytics";

export const handler: Handler = async (event) => {
  if (event.httpMethod !== "POST") return methodNotAllowed("POST");
  const slug = getSlug(event);
  const body = parseBody(event);
  if (!slug || typeof body?.sessionToken !== "string" || !/^[A-Za-z0-9-]{16,80}$/.test(body.sessionToken)) {
    return jsonResponse(400, { error: "invalid_request" });
  }

  try {
    const sql = getSql();
    const address = getClientAddress(event);
    const userAgent = event.headers["user-agent"] ?? "";
    const ipHash = hashVisitor(`rate:${address}`);
    if (!await consumeRateLimit(sql, ipHash, "view", 60)) {
      return jsonResponse(429, { error: "rate_limited" });
    }

    const visitorHash = hashVisitor(`visitor:${address}\n${userAgent}`);
    const sessionHash = hashVisitor(`session:${address}\n${userAgent}\n${body.sessionToken}`);
    const rows = await sql`
      SELECT * FROM record_article_view(${slug}, ${visitorHash}, ${sessionHash})
    `;
    return jsonResponse(200, {
      recorded: Boolean(rows[0]?.recorded),
      views: Number(rows[0]?.view_count ?? 0),
      uniqueViews: Number(rows[0]?.unique_view_count ?? 0),
    });
  } catch (error) {
    console.error("Article view tracking failed.", error);
    return jsonResponse(500, { error: "analytics_unavailable" });
  }
};
