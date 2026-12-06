"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BookOpen, Clock3, Eye, Folder, Heart, Search, Tag } from "lucide-react";
import type { ReadingPost } from "@/lib/api";
import { fetchAnalytics, type ArticleMetric } from "@/lib/analytics-client";
import { estimateReadingMinutes } from "@/lib/reading-utils";

type SortMode = "newest" | "views" | "likes";
type CategoryNode = {
  name: string;
  path: string;
  count: number;
  children: CategoryNode[];
};

const INBOX = "99_Inbox and To-Classify";

export default function MyReadingPage({ posts }: { posts: ReadingPost[] }) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("newest");
  const [metrics, setMetrics] = useState<Record<string, ArticleMetric>>({});
  const [analyticsError, setAnalyticsError] = useState("");

  useEffect(() => {
    let active = true;
    fetchAnalytics()
      .then((snapshot) => {
        if (!active) return;
        setMetrics(Object.fromEntries(snapshot.articles.map((metric) => [metric.slug, metric])));
        setAnalyticsError("");
      })
      .catch(() => {
        if (active) setAnalyticsError("Live views and likes are temporarily unavailable.");
      });
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => buildCategoryTree(posts), [posts]);
  const allTags = useMemo(
    () => [...new Set(posts.flatMap((post) => post.tags))].sort((a, b) => a.localeCompare(b)),
    [posts],
  );
  const filteredPosts = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();
    return posts
      .filter((post) => {
        const categoryMatches = !selectedCategory
          || post.category === selectedCategory
          || post.category.startsWith(`${selectedCategory} > `);
        const tagMatches = !selectedTag || post.tags.includes(selectedTag);
        const searchMatches = !searchTerm || [
          post.title,
          post.summary,
          post.sourceAuthor ?? "",
          ...post.tags,
        ].some((value) => value.toLowerCase().includes(searchTerm));
        return categoryMatches && tagMatches && searchMatches;
      })
      .sort((a, b) => {
        if (sortMode === "views") return (metrics[b.slug]?.views ?? 0) - (metrics[a.slug]?.views ?? 0);
        if (sortMode === "likes") return (metrics[b.slug]?.likes ?? 0) - (metrics[a.slug]?.likes ?? 0);
        return b.date.localeCompare(a.date);
      });
  }, [metrics, posts, query, selectedCategory, selectedTag, sortMode]);

  return (
    <main className="min-h-screen px-5 py-10 text-slate-800 sm:px-8 lg:py-14">
      <div className="mx-auto max-w-7xl">
        <Link href="/" className="mb-9 inline-flex text-sm font-semibold text-teal-800 hover:text-teal-950">
          &larr; Back to home
        </Link>

        <header className="mb-9 border-b border-slate-200 pb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-800">Writing &amp; reading</p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">My Reading</h1>
              <p className="mt-3 max-w-2xl leading-7 text-slate-600">
                Research notes, useful papers, and ideas worth revisiting.
              </p>
            </div>
            <Link href="/analytics" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-teal-700 hover:text-teal-800">
              Collection analytics
            </Link>
          </div>
        </header>

        <div className="grid gap-8 lg:grid-cols-[250px_minmax(0,1fr)]">
          <aside className="h-fit rounded-xl border border-slate-200 bg-white p-4 lg:sticky lg:top-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Folder size={16} className="text-teal-800" /> Folders
            </h2>
            <button
              type="button"
              onClick={() => setSelectedCategory("")}
              className={`mt-3 flex w-full items-center justify-between rounded-md px-2 py-2 text-left text-sm ${selectedCategory === "" ? "bg-teal-50 font-semibold text-teal-900" : "text-slate-600 hover:bg-slate-50"}`}
            >
              <span>All notes</span><span>{posts.length}</span>
            </button>
            <nav aria-label="Reading categories" className="mt-1">
              {categories.map((category) => (
                <CategoryBranch
                  key={category.path}
                  node={category}
                  selected={selectedCategory}
                  onSelect={setSelectedCategory}
                  depth={0}
                />
              ))}
            </nav>
          </aside>

          <section className="min-w-0">
            <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_190px_180px]">
              <label className="relative block">
                <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search title, summary, author, tags"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                />
              </label>
              <select
                aria-label="Filter by tag"
                value={selectedTag}
                onChange={(event) => setSelectedTag(event.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-teal-700"
              >
                <option value="">All tags</option>
                {allTags.map((tag) => <option key={tag} value={tag}>{tag}</option>)}
              </select>
              <select
                aria-label="Sort articles"
                value={sortMode}
                onChange={(event) => setSortMode(event.target.value as SortMode)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-teal-700"
              >
                <option value="newest">Newest first</option>
                <option value="views">Most viewed</option>
                <option value="likes">Most liked</option>
              </select>
            </div>
            {analyticsError && <p role="status" className="mb-4 text-sm text-amber-800">{analyticsError}</p>}

            {filteredPosts.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-8 text-sm text-slate-500">
                {posts.length ? "No notes match these filters." : "No entries yet. New writing and reading notes will appear here."}
              </p>
            ) : (
              <div className="space-y-4">
                {filteredPosts.map((post) => {
                  const metric = metrics[post.slug];
                  return (
                    <article key={post.slug} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-200 hover:shadow-md sm:p-6">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>{formatDate(post.date)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1"><Clock3 size={13} />{estimateReadingMinutes(post.content)} min read</span>
                        <span className="ml-auto rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-600">{post.readingStatus}</span>
                      </div>
                      <h2 className="mt-3 text-xl font-semibold leading-7 text-slate-950">
                        <Link href={`/reading/${post.slug}`} className="hover:text-teal-800">{post.title}</Link>
                      </h2>
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{post.summary}</p>
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-900">{post.category}</span>
                        {post.tags.map((tag) => (
                          <button key={tag} type="button" onClick={() => setSelectedTag(tag)} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-200">
                            <Tag size={11} />{tag}
                          </button>
                        ))}
                      </div>
                      <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                        {post.sourceAuthor && <span className="mr-auto truncate">By {post.sourceAuthor}</span>}
                        <span className="inline-flex items-center gap-1"><Eye size={14} />{metric?.views ?? "—"}</span>
                        <span className="inline-flex items-center gap-1"><Heart size={14} />{metric?.likes ?? "—"}</span>
                        {!post.sourceAuthor && <span className="mr-auto" />}
                        <Link href={`/reading/${post.slug}`} className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:text-teal-950"><BookOpen size={14} /> Read</Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

function CategoryBranch({
  node,
  selected,
  onSelect,
  depth,
}: {
  node: CategoryNode;
  selected: string;
  onSelect: (path: string) => void;
  depth: number;
}) {
  return (
    <div>
      <button
        type="button"
        onClick={() => onSelect(node.path)}
        className={`flex w-full items-center justify-between rounded-md py-2 text-left text-sm ${selected === node.path ? "font-semibold text-teal-900" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
        style={{ paddingLeft: `${8 + depth * 14}px`, paddingRight: "8px" }}
      >
        <span className="truncate">{node.name}</span><span className="ml-2 text-xs text-slate-400">{node.count}</span>
      </button>
      {node.children.map((child) => (
        <CategoryBranch key={child.path} node={child} selected={selected} onSelect={onSelect} depth={depth + 1} />
      ))}
    </div>
  );
}

function buildCategoryTree(posts: ReadingPost[]): CategoryNode[] {
  const roots: CategoryNode[] = [];
  for (const post of posts) {
    const parts = (post.category || INBOX).split(">").map((part) => part.trim()).filter(Boolean);
    if (!parts.length) parts.push(INBOX);
    let level = roots;
    let path = "";
    for (const part of parts) {
      path = path ? `${path} > ${part}` : part;
      let node = level.find((candidate) => candidate.name === part);
      if (!node) {
        node = { name: part, path, count: 0, children: [] };
        level.push(node);
      }
      node.count += 1;
      level = node.children;
    }
  }
  return roots;
}

function formatDate(value: string) {
  if (!value) return "Date not set";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(value));
}
