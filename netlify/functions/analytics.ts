import {
  consumeRateLimit,
  getClientAddress,
  getSql,
  hashVisitor,
  jsonResponse,
  methodNotAllowed,
  type Handler,
} from "../lib/analytics";

export const handler: Handler = async (event) => {
  if (event.httpMethod !== "GET") return methodNotAllowed("GET");

  try {
    const sql = getSql();
    const ipHash = hashVisitor(`rate:${getClientAddress(event)}`);
    if (!await consumeRateLimit(sql, ipHash, "analytics", 120)) {
      return jsonResponse(429, { error: "rate_limited" });
    }

    const [articles, totals, dailyViews] = await Promise.all([
      sql`
        SELECT slug, view_count AS views, unique_view_count AS "uniqueViews", like_count AS likes
        FROM article_stats
        ORDER BY slug
      `,
      sql`
        SELECT
          COALESCE(SUM(view_count), 0) AS views,
          COALESCE(SUM(unique_view_count), 0) AS "uniqueViews",
          COALESCE(SUM(like_count), 0) AS likes,
          (SELECT COUNT(*) FROM article_views WHERE created_at >= now() - interval '7 days') AS "viewsLast7Days"
        FROM article_stats
      `,
      sql`
        SELECT
          to_char(days.day, 'YYYY-MM-DD') AS date,
          COUNT(views.id)::int AS views,
          COUNT(views.id) FILTER (WHERE views.is_unique)::int AS "uniqueViews"
        FROM generate_series(
          date_trunc('day', now()) - interval '29 days',
          date_trunc('day', now()),
          interval '1 day'
        ) AS days(day)
        LEFT JOIN article_views AS views
          ON date_trunc('day', views.created_at) = days.day
        GROUP BY days.day
        ORDER BY days.day
      `,
    ]);

    return jsonResponse(200, {
      articles: articles.map((item) => ({
        slug: item.slug,
        views: Number(item.views),
        uniqueViews: Number(item.uniqueViews),
        likes: Number(item.likes),
      })),
      totals: {
        views: Number(totals[0]?.views ?? 0),
        uniqueViews: Number(totals[0]?.uniqueViews ?? 0),
        likes: Number(totals[0]?.likes ?? 0),
        viewsLast7Days: Number(totals[0]?.viewsLast7Days ?? 0),
      },
      dailyViews: dailyViews.map((item) => ({
        date: item.date,
        views: Number(item.views),
        uniqueViews: Number(item.uniqueViews),
      })),
    });
  } catch (error) {
    console.error("Analytics query failed.", error);
    return jsonResponse(500, { error: "analytics_unavailable" });
  }
};
