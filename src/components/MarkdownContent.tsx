import React, { type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import { getArticleHeadings, slugifyHeading } from "@/lib/reading-utils";

export default function MarkdownContent({ content }: { content: string }) {
  const occurrences = new Map<string, number>();
  const headings = getArticleHeadings(content);
  const ids = new Map<string, string[]>();
  headings.forEach(({ id, title }) => {
    const base = slugifyHeading(title) || "section";
    ids.set(base, [...(ids.get(base) ?? []), id]);
  });

  function headingId(children: ReactNode) {
    const text = plainText(children);
    const base = slugifyHeading(text) || "section";
    const occurrence = occurrences.get(base) ?? 0;
    occurrences.set(base, occurrence + 1);
    return ids.get(base)?.[occurrence] ?? (occurrence ? `${base}-${occurrence}` : base);
  }

  return (
    <div className="article-content text-base leading-8 text-slate-700">
      <ReactMarkdown
        remarkPlugins={[remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          h1: ({ children, ...props }) => <h1 id={headingId(children)} {...props}>{children}</h1>,
          h2: ({ children, ...props }) => <h2 id={headingId(children)} {...props}>{children}</h2>,
          h3: ({ children, ...props }) => <h3 id={headingId(children)} {...props}>{children}</h3>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

function plainText(value: ReactNode): string {
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(plainText).join("");
  if (React.isValidElement<{ children?: ReactNode }>(value)) return plainText(value.props.children);
  return "";
}
