import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, ExternalLink } from "lucide-react";
import MarkdownContent from "@/components/MarkdownContent";
import { getReadingContent, getReadingPostBySlug } from "@/lib/api";

const EMPTY_READING_SLUG = "__empty__";

export const dynamicParams = false;

export function generateStaticParams() {
  const posts = getReadingContent();
  return posts.length > 0
    ? posts.map((post) => ({ slug: post.slug }))
    : [{ slug: EMPTY_READING_SLUG }];
}

export default async function ReadingDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (slug === EMPTY_READING_SLUG && getReadingContent().length === 0) {
    return (
      <main className="min-h-screen px-5 py-12 text-slate-800 sm:px-8">
        <div className="mx-auto max-w-4xl">
          <Link href="/reading" className="mb-8 inline-block text-sm font-semibold text-teal-800 hover:text-teal-950">
            &larr; Back to My Reading
          </Link>
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">My Reading</h1>
            <p className="mt-4 leading-7 text-slate-600">New entries will appear here when published.</p>
          </article>
        </div>
      </main>
    );
  }

  const post = getReadingPostBySlug(slug);
  if (!post) notFound();

  return (
    <main className="min-h-screen px-5 py-12 text-slate-800 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/reading" className="mb-8 inline-block text-sm font-semibold text-teal-800 hover:text-teal-950">
          &larr; Back to My Reading
        </Link>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="mb-5 flex flex-wrap items-center gap-3 text-sm text-slate-500">
            <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-teal-800">
              My Reading
            </span>
            {post.date && (
              <span className="flex items-center gap-1.5">
                <Calendar size={14} />
                {new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(post.date))}
              </span>
            )}
          </div>

          <h1 className="text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl">{post.title}</h1>
          <p className="mt-5 text-lg leading-8 text-slate-600">{post.summary}</p>

          {post.sourceTitle && (
            <aside className="mt-7 rounded-lg border-l-2 border-teal-700 bg-slate-50 p-4 text-sm text-slate-600">
              <p className="font-semibold text-slate-900">Source article: {post.sourceTitle}</p>
              {post.sourceAuthor && <p className="mt-1">By {post.sourceAuthor}</p>}
              {post.sourceUrl && (
                <a
                  href={post.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 font-semibold text-teal-800 hover:text-teal-950"
                >
                  Open original article <ExternalLink size={14} />
                </a>
              )}
            </aside>
          )}

          <div className="mt-8 border-t border-slate-200 pt-7">
            {post.content.trim() ? (
              <MarkdownContent content={post.content} />
            ) : (
              <p className="text-slate-500">No content provided.</p>
            )}
          </div>
        </article>
      </div>
    </main>
  );
}
