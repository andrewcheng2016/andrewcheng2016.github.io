export interface ArticleMetric {
  slug: string;
  views: number;
  uniqueViews: number;
  likes: number;
}

export interface AnalyticsSnapshot {
  articles: ArticleMetric[];
  dailyViews: Array<{ date: string; views: number; uniqueViews: number }>;
  totals: {
    views: number;
    uniqueViews: number;
    likes: number;
    viewsLast7Days: number;
  };
}

export async function fetchAnalytics(): Promise<AnalyticsSnapshot> {
  const response = await fetch("/api/analytics", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Analytics request failed (${response.status}).`);
  }
  return response.json() as Promise<AnalyticsSnapshot>;
}

function anonymousId(storage: Storage, key: string) {
  const current = storage.getItem(key);
  if (current) return current;

  const value = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  storage.setItem(key, value);
  return value;
}

export function getVisitorToken() {
  return anonymousId(localStorage, "reading-collection-visitor");
}

export function getViewSessionToken() {
  return anonymousId(sessionStorage, "reading-collection-view-session");
}
