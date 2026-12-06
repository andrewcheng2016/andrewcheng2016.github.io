"use client";

import { useEffect, useState } from "react";
import { Eye, Heart, ListTree } from "lucide-react";
import { fetchAnalytics, getViewSessionToken, getVisitorToken, type ArticleMetric } from "@/lib/analytics-client";
import type { ArticleHeading } from "@/lib/reading-utils";

export default function ReaderEngagement({
  slug,
  headings,
}: {
  slug: string;
  headings: ArticleHeading[];
}) {
  const [metric, setMetric] = useState<ArticleMetric | null>(null);
  const [liked, setLiked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [analyticsError, setAnalyticsError] = useState("");
  const [likeError, setLikeError] = useState("");
  const [activeHeading, setActiveHeading] = useState(headings[0]?.id ?? "");

  useEffect(() => {
    try {
      setLiked(localStorage.getItem(likeStorageKey(slug)) === "true");
    } catch {
      setLikeError("Likes require browser storage to remember your choice.");
    }

    let active = true;
    fetchAnalytics()
      .then((snapshot) => {
        if (active) {
          setMetric(snapshot.articles.find((item) => item.slug === slug) ?? {
            slug,
            views: 0,
            uniqueViews: 0,
            likes: 0,
          });
          setAnalyticsError("");
        }
      })
      .catch(() => {
        if (active) setAnalyticsError("Live statistics are temporarily unavailable.");
      });

    const preview = new URLSearchParams(window.location.search);
    if (preview.has("preview") || preview.has("draft") || preview.has("cms_preview")) {
      return () => {
        active = false;
      };
    }

    let sent = false;
    let visibleMillisecondsLeft = 3000;
    let timer: number | undefined;
    let visibleSince = 0;
    const sendView = () => {
      if (sent) return;
      sent = true;
      try {
        fetch(`/api/articles/${encodeURIComponent(slug)}/view`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionToken: getViewSessionToken() }),
        })
          .then(async (response) => {
            if (!response.ok) throw new Error(`View request failed (${response.status}).`);
            return response.json() as Promise<{ recorded: boolean; views: number; uniqueViews: number }>;
          })
          .then((result) => {
            if (active && result.recorded) {
              setMetric((current) => current && {
                ...current,
                views: result.views,
                uniqueViews: result.uniqueViews,
              });
            }
          })
          .catch(() => {
            if (active) setAnalyticsError("Could not record this view. The page itself is unaffected.");
          });
      } catch {
        if (active) setAnalyticsError("Could not record this view. The page itself is unaffected.");
      }
    };
    const startViewTimer = () => {
      if (sent || timer !== undefined || document.visibilityState !== "visible") return;
      visibleSince = performance.now();
      timer = window.setTimeout(sendView, visibleMillisecondsLeft);
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden" && timer !== undefined) {
        window.clearTimeout(timer);
        timer = undefined;
        visibleMillisecondsLeft -= performance.now() - visibleSince;
      } else {
        startViewTimer();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    startViewTimer();

    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) setActiveHeading(visible.target.id);
    }, { rootMargin: "-15% 0px -70% 0px" });
    headings.forEach(({ id }) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });

    return () => {
      active = false;
      if (timer !== undefined) window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      observer.disconnect();
    };
  }, [headings, slug]);

  async function toggleLike() {
    if (busy) return;
    const previousLiked = liked;
    const previousCount = metric?.likes ?? 0;
    setBusy(true);
    setLikeError("");
    setLiked(!previousLiked);
    setMetric((current) => current && {
      ...current,
      likes: Math.max(0, current.likes + (previousLiked ? -1 : 1)),
    });
    try {
      const response = await fetch(`/api/articles/${encodeURIComponent(slug)}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorToken: getVisitorToken() }),
      });
      if (!response.ok) throw new Error(`Like request failed (${response.status}).`);
      const result = await response.json() as { liked: boolean; likes: number };
      setLiked(result.liked);
      setMetric((current) => current && { ...current, likes: result.likes });
      try {
        localStorage.setItem(likeStorageKey(slug), String(result.liked));
      } catch {
        setLikeError("Your like was saved, but this browser could not remember it.");
      }
    } catch (error) {
      setLiked(previousLiked);
      setMetric((current) => current && { ...current, likes: previousCount });
      setLikeError(error instanceof Error ? error.message : "Could not update your like.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside className="space-y-5 lg:sticky lg:top-8 lg:self-start">
      {headings.length > 0 && (
        <nav aria-label="Article table of contents" className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <ListTree size={16} className="text-teal-800" /> On this page
          </h2>
          <ul className="mt-3 space-y-1.5">
            {headings.map((heading) => (
              <li key={heading.id}>
                <a
                  href={`#${heading.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    document.getElementById(heading.id)?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={`block border-l-2 py-1 text-sm leading-5 ${activeHeading === heading.id ? "border-teal-700 font-semibold text-teal-900" : "border-transparent text-slate-500 hover:text-slate-900"}`}
                  style={{ paddingLeft: `${10 + (heading.level - 1) * 10}px` }}
                >
                  {heading.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-4 flex items-center justify-between text-sm text-slate-500">
          <span className="inline-flex items-center gap-1.5"><Eye size={15} /> Views</span>
          <span className="font-semibold text-slate-800">{metric ? metric.views : "—"}</span>
        </div>
        <button
          type="button"
          onClick={toggleLike}
          disabled={busy}
          aria-pressed={liked}
          className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition active:scale-95 disabled:cursor-wait disabled:opacity-70 ${liked ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-700"}`}
        >
          <Heart size={17} fill={liked ? "currentColor" : "none"} className={liked ? "animate-pulse" : ""} />
          {liked ? "Liked" : "Like"} <span>{metric ? metric.likes : "—"}</span>
        </button>
        {likeError && <p role="alert" className="mt-2 text-xs text-rose-700">{likeError}</p>}
        {analyticsError && <p role="status" className="mt-2 text-xs text-amber-800">{analyticsError}</p>}
      </div>
    </aside>
  );
}

function likeStorageKey(slug: string) {
  return `reading-like:${slug}`;
}
