import { createHmac } from "node:crypto";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

export interface HandlerEvent {
  httpMethod: string;
  headers: Record<string, string | undefined>;
  queryStringParameters?: Record<string, string | undefined> | null;
  body?: string | null;
}

export interface HandlerResponse {
  statusCode: number;
  headers?: Record<string, string | number | boolean>;
  body?: string;
}

export type Handler = (event: HandlerEvent) => Promise<HandlerResponse>;

export type AnalyticsSql = NeonQueryFunction<false, false>;

export function getSql(): AnalyticsSql {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("Missing required DATABASE_URL environment variable.");
  return neon(connectionString);
}

export function jsonResponse(statusCode: number, body: unknown): HandlerResponse {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
    body: JSON.stringify(body),
  };
}

export function getSlug(event: HandlerEvent): string | null {
  const slug = event.queryStringParameters?.slug;
  return slug && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,119}$/.test(slug) ? slug : null;
}

export function getClientAddress(event: HandlerEvent) {
  return event.headers["x-nf-client-connection-ip"]
    || event.headers["client-ip"]
    || "unknown";
}

export function hashVisitor(value: string) {
  const secret = process.env.VISITOR_HASH_SECRET;
  if (!secret) throw new Error("Missing required VISITOR_HASH_SECRET environment variable.");
  return createHmac("sha256", secret).update(value).digest("hex");
}

export async function consumeRateLimit(
  sql: AnalyticsSql,
  ipHash: string,
  action: string,
  maxRequests: number,
) {
  const rows = await sql`
    INSERT INTO api_rate_limits (ip_hash, action, window_start, request_count)
    VALUES (${ipHash}, ${action}, date_trunc('minute', now()), 1)
    ON CONFLICT (ip_hash, action) DO UPDATE SET
      request_count = CASE
        WHEN api_rate_limits.window_start < EXCLUDED.window_start THEN 1
        ELSE api_rate_limits.request_count + 1
      END,
      window_start = GREATEST(api_rate_limits.window_start, EXCLUDED.window_start)
    RETURNING request_count
  `;
  return Number(rows[0]?.request_count ?? maxRequests + 1) <= maxRequests;
}

export function parseBody(event: HandlerEvent): Record<string, unknown> | null {
  if (!event.body || event.body.length > 2000) return null;
  try {
    const body: unknown = JSON.parse(event.body);
    if (body && typeof body === "object" && !Array.isArray(body)) {
      return body as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

export function isAnonymousToken(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9-]{16,80}$/.test(value);
}

export function methodNotAllowed(allowed: string): HandlerResponse {
  const response = jsonResponse(405, { error: "method_not_allowed" });
  return { ...response, headers: { ...response.headers, Allow: allowed } };
}
