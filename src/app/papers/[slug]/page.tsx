import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, ExternalLink } from "lucide-react";
import { getPostBySlug, getContent } from "@/lib/api";
import MarkdownContent from "@/components/MarkdownContent";

const EMPTY_PAPERS_SLUG = "__empty__";

export const dynamicParams = false;

export function generateStaticParams() {
  const papers = getContent("papers");

  if (papers.length === 0) {
    return [{ slug: EMPTY_PAPERS_SLUG }];
  }

  return papers.map((post) => ({
    slug: post.slug,
  }));
}

export default async function PaperDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const hasPapers = getContent("papers").length > 0;

  if (!hasPapers && slug === EMPTY_PAPERS_SLUG) {
    return (
      <main className="min-h-screen px-5 py-12 text-slate-800 sm:px-8">
        <div className="mx-auto max-w-4xl">
          <Link
            href="/papers"
            className="mb-8 inline-block text-sm font-semibold text-teal-800 hover:text-teal-950"
          >
            &larr; Back to research
          </Link>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            <span className="mb-4 inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
              No entries
            </span>
            <h1 className="mb-4 text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl">
              No papers published yet.
            </h1>
            <p className="text-base leading-8 text-slate-600 sm:text-lg">
              This placeholder page exists so static export can succeed even when the papers collection is empty.
            </p>
          </article>
        </div>
      </main>
    );
  }

  const post = getPostBySlug("papers", slug);

  if (!post) {
    notFound();
  }

  return (
    <main className="min-h-screen px-5 py-12 text-slate-800 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/papers"
          className="mb-8 inline-block text-sm font-semibold text-teal-800 hover:text-teal-950"
        >
          &larr; Back to research
        </Link>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="mb-5 flex flex-wrap items-center gap-3 text-sm text-slate-500">
            <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-teal-800">{post.type || "Paper"}</span>
            {post.venue && <span className="font-medium text-slate-700">{post.venue}</span>}
            {post.date && (
              <span className="flex items-center gap-1.5">
                <Calendar size={14} />
                {new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(post.date))}
              </span>
            )}
          </div>

          <h1 className="mb-4 text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl">
            {post.title}
          </h1>

          {post.authors && (
            <p className="mb-6 border-l-2 border-teal-700 pl-4 text-base leading-7 text-slate-600 sm:text-lg">
              {post.authors}
            </p>
          )}

          {post.link && (
            <a
              href={post.link}
              target="_blank"
              rel="noreferrer"
              className="mb-8 inline-flex items-center gap-2 rounded-md bg-teal-800 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-900"
            >
              <ExternalLink size={16} />
              View paper
            </a>
          )}

          <div className="border-t border-slate-200 pt-7">
            {post.content?.trim() ? (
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