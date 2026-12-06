"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import type { CvPublication, Post } from "@/lib/api";

export default function PapersList({
  publications,
  papers,
}: {
  publications: CvPublication[];
  papers: Post[];
}) {
  return (
    <main className="min-h-screen px-5 py-12 text-slate-800 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="mb-12 inline-block text-sm font-semibold text-teal-800 hover:text-teal-950">&larr; Back to home</Link>

        <header className="mb-10 border-b border-slate-200 pb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-800">Research</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">Publications &amp; research</h1>
          <p className="mt-4 max-w-2xl leading-7 text-slate-600">A complete list of my publications, research papers, and academic work.</p>
        </header>

        {publications.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600">
            No publications have been added yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {publications.map((publication, index) => {
              const paper = papers.find((item) => item.title.trim().toLowerCase() === publication.title.trim().toLowerCase());
              const href = paper ? `/papers/${paper.slug}` : publication.link;

              return (
                <motion.article
                  key={`${publication.title}-${index}`}
                  initial={{ y: 12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: index * 0.04 }}
                  className="py-6 first:pt-0"
                >
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
                    <span className="font-semibold uppercase tracking-wide text-teal-800">{publication.type}</span>
                    <span aria-hidden="true">·</span>
                    <span>{publication.venue}</span>
                  </div>
                  <h2 className="mt-2 text-lg font-semibold leading-7 text-slate-900 sm:text-xl">{publication.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{publication.authors}</p>
                  {href && (
                    <Link
                      href={href}
                      target={paper || !publication.link ? undefined : "_blank"}
                      rel={paper || !publication.link ? undefined : "noreferrer"}
                      className="mt-3 inline-block text-sm font-semibold text-teal-800 hover:text-teal-950"
                    >
                      {paper ? "Read abstract" : "View publication"} &rarr;
                    </Link>
                  )}
                </motion.article>
              );
            })}
          </div>
        )}

        <div className="mt-10 rounded-xl border border-slate-200 bg-white p-6 sm:flex sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">My Reading</h2>
            <p className="mt-1 text-sm text-slate-600">My writing and reflections on articles I have read.</p>
          </div>
          <Link href="/reading" className="mt-4 inline-block text-sm font-semibold text-teal-800 hover:text-teal-950 sm:mt-0">
            Browse My Reading &rarr;
          </Link>
        </div>
      </div>
    </main>
  );
}