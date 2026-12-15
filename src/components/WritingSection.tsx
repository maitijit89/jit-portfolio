import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ARTICLES } from "@/data/articles";

export function WritingSection() {
  return (
    <section
      id="writing"
      aria-labelledby="writing-heading"
      className="py-16 sm:py-24 lg:py-28 px-4 sm:px-6 lg:px-8 bg-zinc-100/60"
    >
      <div className="max-w-6xl mx-auto space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-500">
              04 / Engineering Writing
            </p>
            <h2
              id="writing-heading"
              className="font-display section-title font-semibold tracking-tight text-zinc-950"
            >
              Notes on systems &amp; execution.
            </h2>
          </div>

          <Link
            href="/articles"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-900 transition-colors"
          >
            <span>All articles ({ARTICLES.length})</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl divide-y divide-zinc-200 overflow-hidden">
          {ARTICLES.map((article) => (
            <Link
              key={article.slug}
              href={`/articles/${article.slug}`}
              className="group block p-5 sm:p-6 hover:bg-zinc-50 transition-colors"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline">
                <div className="md:col-span-3 flex flex-wrap md:flex-col gap-x-3 gap-y-1 font-mono text-xs text-zinc-500 tabular-nums">
                  <span>{article.publishedAt}</span>
                  <span className="text-blue-700">{article.category}</span>
                </div>

                <div className="md:col-span-7 space-y-1.5">
                  <h3 className="font-display text-lg sm:text-xl font-semibold text-zinc-950 group-hover:text-blue-700 transition-colors">
                    {article.title}
                  </h3>
                  <p className="text-sm text-zinc-600 leading-relaxed line-clamp-2">
                    {article.summary}
                  </p>
                </div>

                <div className="md:col-span-2 flex items-center md:justify-end gap-2 font-mono text-xs text-zinc-500">
                  <span className="tabular-nums">{article.readTime}</span>
                  <ArrowUpRight
                    className="w-4 h-4 text-zinc-400 group-hover:text-blue-700 transition-colors"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
