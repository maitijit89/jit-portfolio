import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, List, Tag } from "lucide-react";
import { ShareButton } from "@/components/ShareButton";
import { ScrollProgressBar } from "@/components/ScrollProgressBar";
import { ARTICLES } from "@/data/articles";
import type { ReactNode } from "react";

export function generateStaticParams() {
  return ARTICLES.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = ARTICLES.find((a) => a.slug === slug);

  if (!article) {
    return {
      title: "Article Not Found",
    };
  }

  return {
    title: article.title,
    description: article.summary,
    keywords: article.tags,
    authors: [{ name: article.author.name }],
    openGraph: {
      title: article.title,
      description: article.subtitle,
      type: "article",
      authors: [article.author.name],
      tags: article.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.subtitle,
    },
  };
}

function renderFormattedText(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, i) => {
    if (token.startsWith("**") && token.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-zinc-950">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("`") && token.endsWith("`")) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded bg-zinc-100 border border-zinc-200 text-blue-700 font-mono text-[0.88em]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return token;
  });
}

function slugifyHeading(heading: string) {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default async function ArticleDetailPage({
  params,
}: PageProps<"/articles/[slug]">) {
  const { slug } = await params;
  const article = ARTICLES.find((a) => a.slug === slug);

  if (!article) {
    notFound();
  }

  const headings = article.content
    .filter((p) => p.startsWith("## "))
    .map((p) => {
      const text = p.replace("## ", "");
      return { text, id: slugifyHeading(text) };
    });

  return (
    <div className="min-h-screen bg-[#fafaf9] text-zinc-950 py-12 px-4 sm:px-6 lg:px-8">
      <ScrollProgressBar />

      <main id="main-content" tabIndex={-1} className="max-w-4xl mx-auto">
        {/* Top breadcrumb & share */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-zinc-200 mb-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-3 text-sm">
            <Link
              href="/articles"
              className="inline-flex items-center gap-1.5 font-medium text-zinc-700 hover:text-zinc-950 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>All articles</span>
            </Link>
            <span className="text-zinc-300" aria-hidden="true">
              /
            </span>
            <span className="font-mono text-xs text-blue-700 truncate max-w-52 sm:max-w-xs">
              {article.category}
            </span>
          </nav>

          <ShareButton title={article.title} />
        </div>

        {/* Main article surface */}
        <article className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-10 md:p-14 mb-10">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-zinc-500 mb-4 tabular-nums">
            <span className="text-blue-700 uppercase tracking-wider">
              {article.category}
            </span>
            <span aria-hidden="true">·</span>
            <span>{article.publishedAt}</span>
            <span aria-hidden="true">·</span>
            <span>{article.readTime}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight text-zinc-950 leading-[1.1] mb-4">
            {article.title}
          </h1>

          <p className="max-w-[65ch] text-base sm:text-lg text-zinc-600 leading-relaxed mb-8">
            {article.subtitle}
          </p>

          {/* Author row */}
          <div className="flex items-center gap-3.5 py-4 border-y border-zinc-200 mb-8">
            <div
              aria-hidden="true"
              className="w-10 h-10 rounded-lg bg-zinc-950 text-white flex items-center justify-center font-mono font-semibold text-xs shrink-0"
            >
              {article.author.avatar}
            </div>
            <div>
              <p className="text-sm font-semibold text-zinc-950">
                {article.author.name}
              </p>
              <p className="text-xs text-zinc-500">{article.author.role}</p>
            </div>
          </div>

          {/* Table of contents */}
          {headings.length > 0 && (
            <nav
              aria-label="Table of contents"
              className="mb-10 p-4 sm:p-5 rounded-lg bg-zinc-50 border border-zinc-200"
            >
              <div className="flex items-center gap-2 font-mono text-2xs uppercase tracking-wider text-zinc-600 mb-3">
                <List className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                <span>In this article</span>
              </div>
              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm">
                {headings.map((h) => (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      className="text-zinc-700 hover:text-blue-700 transition-colors inline-block py-0.5"
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          {/* Prose content */}
          <div className="prose prose-zinc max-w-[68ch] text-base leading-relaxed space-y-6 text-zinc-700">
            {article.content.map((paragraph, index) => {
              if (paragraph.startsWith("## ")) {
                const headingText = paragraph.replace("## ", "");
                return (
                  <h2
                    key={index}
                    id={slugifyHeading(headingText)}
                    className="scroll-mt-24 font-display text-xl sm:text-2xl font-semibold text-zinc-950 pt-4 pb-2 border-b border-zinc-200"
                  >
                    {headingText}
                  </h2>
                );
              }
              if (paragraph.startsWith("- ")) {
                return (
                  <div key={index} className="flex items-start gap-2.5 pl-1">
                    <span className="text-blue-700 mt-0.5" aria-hidden="true">
                      –
                    </span>
                    <span className="text-zinc-700">
                      {renderFormattedText(paragraph.replace("- ", ""))}
                    </span>
                  </div>
                );
              }
              if (/^\d+\./.test(paragraph)) {
                return (
                  <div key={index} className="pl-1 font-medium text-zinc-900">
                    {renderFormattedText(paragraph)}
                  </div>
                );
              }
              return (
                <p key={index} className="leading-relaxed">
                  {renderFormattedText(paragraph)}
                </p>
              );
            })}
          </div>

          {/* Tags */}
          <div className="pt-8 mt-10 border-t border-zinc-200">
            <p className="font-mono text-2xs uppercase tracking-wider text-zinc-500 mb-3">
              Topics &amp; Technologies
            </p>
            <ul className="flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <li
                  key={tag}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-mono text-xs bg-zinc-50 border border-zinc-200 text-zinc-700"
                >
                  <Tag className="w-3 h-3 text-zinc-400" aria-hidden="true" />
                  <span>{tag}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>

        {/* Bottom navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/articles"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-zinc-200 hover:border-zinc-400 text-xs sm:text-sm font-medium text-zinc-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to all articles</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-white text-xs sm:text-sm font-medium transition-colors"
          >
            <span>Return to portfolio</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
