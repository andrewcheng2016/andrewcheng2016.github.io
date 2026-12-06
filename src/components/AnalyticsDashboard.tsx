"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Eye, FileText, Heart, Users } from "lucide-react";
import { fetchAnalytics, type AnalyticsSnapshot } from "@/lib/analytics-client";
import type { ReadingPost } from "@/lib/api";

export default function AnalyticsDashboard({ posts }: { posts: ReadingPost[] }) {
  const [snapshot, setSnapshot] = useState<AnalyticsSnapshot | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchAnalytics()
      .then((result) => {
        if (active) {
          setSnapshot(result);
          setError("");
        }
      })
      .catch(() => {
        if (active) setError("Analytics service is unavailable. Check the Netlify function and database setup.");
      });
    return () => {
      active = false;
    };
  }, []);

  const postBySlug = useMemo(() => new Map(posts.map((post) => [post.slug, post])), [posts]);
  const metrics = (snapshot?.articles ?? []).filter((item) => postBySlug.has(item.slug));
  const topViewed = [...metrics].sort((a, b) => b.views - a.views).slice(0, 5);
  const topLiked = [...metrics].sort((a, b) => b.likes - a.likes).slice(0, 5);
  const maxDailyViews = Math.max(1, ...(snapshot?.dailyViews.map((day) => day.views) ?? [0]));

  return (
    <main className="min-h-screen px-5 py-10 text-slate-800 sm:px-8 lg:py-14">
      <div className="mx-auto max-w-7xl">
        <Link href="/reading" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-teal-800 hover:text-teal-950">
          <ArrowLeft size={16} /> Back to My Reading
        </Link>
        <header className="mb-8 border-b border-slate-200 pb-7">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-800">Collection overview</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-950">Reading analytics</h1>
          <p className="mt-3 text-slate-600">Aggregated activity across your public reading notes.</p>
        </header>

        {error && <p role="alert" className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{error}</p>}

        <section aria-label="Collection metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="Articles" value={posts.length} icon={<FileText size={18} />} />
          <MetricCard label="Total views" value={snapshot?.totals.views} icon={<Eye size={18} />} />
          <MetricCard label="Unique visits" value={snapshot?.totals.uniqueViews} icon={<Users size={18} />} />
          <MetricCard label="Total likes" value={snapshot?.totals.likes} icon={<Heart size={18} />} />
        </section>
        <div className="mt-4 inline-flex rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600">
          Views in the last 7 days: <strong className="ml-1.5 text-slate-900">{snapshot?.totals.viewsLast7Days ?? "—"}</strong>
        </div>

        <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold text-slate-950">Daily views</h2>
            <p className="text-sm text-slate-500">Last 30 days</p>
          </div>
          {!snapshot ? (
            <p className="mt-6 text-sm text-slate-500">{error ? "Trend data could not be loaded." : "Loading analytics…"}</p>
          ) : (
            <>
              <div className="mt-6 flex h-48 items-end gap-1 border-b border-slate-200 pb-1 sm:gap-2">
                {snapshot.dailyViews.map((day) => (
                  <div key={day.date} className="group relative flex h-full min-w-0 flex-1 items-end" title={`${day.date}: ${day.views} views`}>
                    <div
                      className="w-full rounded-t-sm bg-teal-600 transition-colors group-hover:bg-teal-800"
                      style={{ height: `${Math.max(day.views ? 6 : 1, (day.views / maxDailyViews) * 100)}%` }}
                    />
                    <span className="sr-only">{day.date}: {day.views} views</span>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between text-xs text-slate-500">
                <span>{formatShortDate(snapshot.dailyViews[0]?.date)}</span>
                <span>{formatShortDate(snapshot.dailyViews[Math.floor(snapshot.dailyViews.length / 2)]?.date)}</span>
                <span>{formatShortDate(snapshot.dailyViews.at(-1)?.date)}</span>
              </div>
            </>
          )}
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <Ranking title="Most viewed" values={topViewed} postBySlug={postBySlug} metric="views" />
          <Ranking title="Most liked" values={topLiked} postBySlug={postBySlug} metric="likes" />
        </div>
      </div>
    </main>
  );
}

function MetricCard({ label, value, icon }: { label: string; value?: number; icon: React.ReactNode }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between text-sm font-medium text-slate-500">
        {label}<span className="text-teal-800">{icon}</span>
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">{value ?? "—"}</p>
    </article>
  );
}

function Ranking({
  title,
  values,
  postBySlug,
  metric,
}: {
  title: string;
  values: AnalyticsSnapshot["articles"];
  postBySlug: Map<string, ReadingPost>;
  metric: "views" | "likes";
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
      {!values.length ? (
        <p className="mt-4 text-sm text-slate-500">No engagement data yet.</p>
      ) : (
        <ol className="mt-3 divide-y divide-slate-100">
          {values.map((item, index) => (
            <li key={item.slug} className="flex items-center gap-3 py-3">
              <span className="w-6 text-sm font-semibold text-slate-400">{index + 1}</span>
              <Link href={`/reading/${item.slug}`} className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800 hover:text-teal-800">
                {postBySlug.get(item.slug)?.title ?? item.slug}
              </Link>
              <span className="text-sm font-semibold tabular-nums text-slate-600">{item[metric]}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function formatShortDate(value?: string) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
}
