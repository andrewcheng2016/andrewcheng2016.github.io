"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, FileDown, Github, GraduationCap } from "lucide-react";
import type { CvData } from "@/lib/api";

export default function ProfessionalHomePage({ cv }: { cv: CvData }) {
  return (
    <main className="min-h-screen text-slate-800">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8" aria-label="Main navigation">
          <Link href="/" className="text-sm font-bold tracking-wide text-slate-900">
            ANDREW CHENG
          </Link>
          <div className="flex items-center gap-5 text-sm font-medium text-slate-600 sm:gap-8">
            <a className="transition hover:text-teal-700" href="#about">About</a>
            <a className="transition hover:text-teal-700" href="#experience">Experience</a>
            <a className="transition hover:text-teal-700" href="#education">Education</a>
            <Link className="transition hover:text-teal-700" href="/papers">Research</Link>
            <Link className="transition hover:text-teal-700" href="/reading">My Reading</Link>
          </div>
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-[1.2fr_0.8fr] lg:gap-20">
        <div>
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">
            Researcher · Engineer
          </p>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.08] tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
            Andrew {cv.nameBottom} <span className="text-teal-700">{cv.nameTop}</span>
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-600">{cv.summary}</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-600">
            <span>{cv.role}</span>
            <span>{cv.focus}</span>
          </div>
          <div className="mt-9 flex flex-wrap gap-3">
            <a
              href={cv.downloadUrl}
              download
              className="inline-flex items-center gap-2 rounded-md bg-teal-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
            >
              <FileDown size={17} /> Download CV
            </a>
            <a
              href="https://github.com/andrewcheng2016"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
            >
              <Github size={17} /> GitHub <ArrowUpRight size={15} />
            </a>
          </div>
          <a href="#about" className="mt-12 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-teal-800">
            Explore profile <ArrowDown size={15} />
          </a>
        </div>
        <div className="relative mx-auto w-full max-w-sm">
          <div className="absolute -bottom-4 -right-4 h-full w-full rounded-2xl border border-teal-200" aria-hidden="true" />
          <Image
            src="/profile.png"
            alt="Portrait of Andrew Cheng"
            width={640}
            height={640}
            priority
            className="relative aspect-[4/5] w-full rounded-2xl object-cover object-[center_18%] shadow-xl"
          />
        </div>
      </section>

      <section id="about" className="scroll-mt-24 border-y border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-5 px-5 sm:px-8 md:grid-cols-[220px_1fr] md:gap-12">
          <SectionLabel number="01" title="Profile" />
          <div className="max-w-3xl">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Building useful technology through research and engineering.</h2>
            <p className="mt-5 text-base leading-8 text-slate-600">{cv.summary}</p>
            <div className="mt-8 flex flex-wrap gap-2">
              {cv.skills.map((skill) => (
                <span key={skill} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-700">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="experience" className="scroll-mt-24 py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-5 px-5 sm:px-8 md:grid-cols-[220px_1fr] md:gap-12">
          <SectionLabel number="02" title="Experience" />
          <div className="divide-y divide-slate-200">
            {cv.experiences.map((item, index) => (
              <article key={`${item.org}-${index}`} className="grid gap-2 py-6 first:pt-0 sm:grid-cols-[150px_1fr] sm:gap-6">
                <p className="text-sm font-medium text-slate-500">{item.year}</p>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{item.role}</h3>
                  <p className="mt-1 text-sm font-medium text-teal-800">{item.org}</p>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">{item.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="education" className="scroll-mt-24 border-y border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-5 px-5 sm:px-8 md:grid-cols-[220px_1fr] md:gap-12">
          <SectionLabel number="03" title="Education" />
          <div className="grid gap-4 md:grid-cols-2">
            {cv.education.map((item, index) => (
              <article key={`${item.school}-${index}`} className="rounded-xl border border-slate-200 p-5">
                <GraduationCap className="text-teal-800" size={20} />
                <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">{item.year}</p>
                <h3 className="mt-2 font-semibold text-slate-900">{item.degree}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.school}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-5 px-5 sm:px-8 md:grid-cols-[220px_1fr] md:gap-12">
          <SectionLabel number="04" title="Research" />
          <div className="max-w-3xl">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">Selected publications &amp; ongoing work</h2>
            <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
              {cv.publications.slice(0, 3).map((publication, index) => (
                <article key={`${publication.title}-${index}`} className="py-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-teal-800">{publication.type} · {publication.venue}</p>
                  <h3 className="mt-2 font-semibold leading-6 text-slate-900">{publication.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{publication.authors}</p>
                </article>
              ))}
            </div>
            <Link href="/papers" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-teal-800 hover:text-teal-950">
              View all research <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>© {new Date().getFullYear()} Andrew Cheng</span>
          <a href="https://github.com/andrewcheng2016" target="_blank" rel="noreferrer" className="hover:text-teal-800">GitHub profile</a>
        </div>
      </footer>
    </main>
  );
}

function SectionLabel({ number, title }: { number: string; title: string }) {
  return (
    <div className="flex items-baseline gap-3 md:block">
      <span className="text-xs font-semibold tracking-widest text-teal-800">{number}</span>
      <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500 md:mt-3">{title}</h2>
    </div>
  );
}
