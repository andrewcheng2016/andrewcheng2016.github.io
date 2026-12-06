import Link from "next/link";
import type { ReadingPost } from "@/lib/api";

export default function MyReadingPage({ posts }: { posts: ReadingPost[] }) {
  return (
    <main className="min-h-screen px-5 py-12 text-slate-800 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="mb-12 inline-block text-sm font-semibold text-teal-800 hover:text-teal-950">
          &larr; Back to home
        </Link>

        <header className="mb-12 border-b border-slate-200 pb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-800">Writing &amp; reading</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">My Reading</h1>
          <p className="mt-4 max-w-2xl leading-7 text-slate-600">
            My articles and reflections on ideas and articles I have read.
          </p>
        </header>

        {posts.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-8 text-sm text-slate-500">
            No entries yet. New writing and reading notes will appear here.
          </p>
        ) : (
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {posts.map((post) => (
              <article key={post.slug} className="py-6 first:pt-0">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  {formatDate(post.date)}
                  {post.sourceTitle && <> · Source: {post.sourceTitle}</>}
                </p>
                <h2 className="mt-2 text-xl font-semibold leading-7 text-slate-900">
                  <Link href={`/reading/${post.slug}`} className="hover:text-teal-800">
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{post.summary}</p>
                <Link
                  href={`/reading/${post.slug}`}
                  className="mt-3 inline-block text-sm font-semibold text-teal-800 hover:text-teal-950"
                >
                  Read more &rarr;
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function formatDate(value: string) {
  if (!value) return "Date not set";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(value));
}
