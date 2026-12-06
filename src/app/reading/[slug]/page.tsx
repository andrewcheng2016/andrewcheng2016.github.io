import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, ExternalLink, Github, Clock3 } from "lucide-react";
import MarkdownContent from "@/components/MarkdownContent";
import ReaderEngagement from "@/components/ReaderEngagement";
import { getReadingContent, getReadingPostBySlug } from "@/lib/api";
import { estimateReadingMinutes, getArticleHeadings } from "@/lib/reading-utils";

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
  const headings = getArticleHeadings(post.content);
  const keyTakeaways = [
    { title: "Research Question", content: post.researchQuestion },
    { title: "Novelty / Contributions", content: post.novelty },
    { title: "Limitations", content: post.limitations },
  ].filter((item): item is { title: string; content: string } => Boolean(item.content));

  return (
    <main className="min-h-screen px-5 py-12 text-slate-800 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <Link href="/reading" className="mb-8 inline-block text-sm font-semibold text-teal-800 hover:text-teal-950">
          &larr; Back to My Reading
        </Link>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_270px]">
          <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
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
              <span className="flex items-center gap-1.5"><Clock3 size={14} />{estimateReadingMinutes(post.content)} min read</span>
            </div>

            <h1 className="text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl">{post.title}</h1>
            <p className="mt-5 text-lg leading-8 text-slate-600">{post.summary}</p>

            {(post.sourceTitle || post.sourceAuthor || post.venueYear || post.sourceUrl || post.codeUrl) && (
              <aside className="mt-7 rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-800">Original source</p>
                {post.sourceTitle && <h2 className="mt-2 text-base font-semibold leading-6 text-slate-900">{post.sourceTitle}</h2>}
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                  {post.sourceAuthor && <span>{post.sourceAuthor}</span>}
                  {post.venueYear && <span>{post.venueYear}</span>}
                </div>
                <div className="mt-3 flex flex-wrap gap-3">
                  {post.sourceUrl && (
                    <a href={post.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:text-teal-950">
                      Open original <ExternalLink size={14} />
                    </a>
                  )}
                  {post.codeUrl && (
                    <a href={post.codeUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:text-teal-950">
                      Code / GitHub <Github size={14} />
                    </a>
                  )}
                </div>
              </aside>
            )}

            {keyTakeaways.length > 0 && (
              <section aria-label="Key takeaways" className="mt-7 grid gap-3 md:grid-cols-3">
                {keyTakeaways.map((item) => (
                  <div key={item.title} className="rounded-lg border border-teal-100 bg-teal-50/60 p-4">
                    <h2 className="text-sm font-semibold text-teal-950">{item.title}</h2>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{item.content}</p>
                  </div>
                ))}
              </section>
            )}

            <div className="mt-8 border-t border-slate-200 pt-7">
              {post.content.trim() ? (
                <MarkdownContent content={post.content} />
              ) : (
                <p className="text-slate-500">No content provided.</p>
              )}
            </div>
          </article>

          <ReaderEngagement slug={post.slug} headings={headings} />
        </div>
      </div>
    </main>
  );
}
