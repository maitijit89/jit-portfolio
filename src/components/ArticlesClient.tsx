"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Search, RotateCcw } from "lucide-react";
import { useCommandPalette } from "@/components/CommandPalette";
import type { Article } from "@/data/articles";

export function ArticlesClient({ articles }: { articles: Article[] }) {
  const { setOpen: setCommandOpen } = useCommandPalette();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(articles.map((a) => a.category)))],
    [articles]
  );

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((a) => {
      const matchesCat =
        selectedCategory === "All" || a.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [articles, selectedCategory, searchQuery]);

  const resetFilters = () => {
    setSelectedCategory("All");
    setSearchQuery("");
  };

  return (
    <div className="min-h-screen bg-[#fafaf9] text-zinc-950 py-12 px-4 sm:px-6 lg:px-8">
      <main id="main-content" tabIndex={-1} className="max-w-5xl mx-auto">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-zinc-200 mb-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-zinc-700 hover:text-zinc-950 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to portfolio</span>
          </Link>

          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Open quick command menu"
            className="inline-flex items-center gap-1.5 min-h-10 px-3 py-1.5 rounded-md bg-white border border-zinc-200 hover:border-zinc-400 text-xs font-mono text-zinc-600 transition-colors cursor-pointer"
          >
            <span>⌘K</span>
            <span className="hidden sm:inline text-zinc-400">Jump</span>
          </button>
        </div>

        {/* Header */}
        <header className="mb-10 space-y-3">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-500">
            Engineering Publications
          </p>
          <h1 className="font-display hero-title font-semibold tracking-tight text-zinc-950">
            Articles &amp; architecture notes.
          </h1>
          <p className="max-w-[62ch] text-base text-zinc-600 leading-relaxed">
            Technical guides covering distributed backends, cross-platform Flutter
            performance, and practical autonomous AI workflows.
          </p>
        </header>

        {/* Search & category filters */}
        <search
          aria-label="Search and filter articles"
          className="space-y-4 mb-10 pb-8 border-b border-zinc-200"
        >
          <div className="max-w-md relative">
            <label htmlFor="article-search" className="visually-hidden">
              Search articles by title, topic, or technology tag
            </label>
            <Search
              className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="article-search"
              type="search"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles, topics, or tags..."
              className="w-full min-h-11 pl-10 pr-4 py-2.5 rounded-lg bg-white border border-zinc-200 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-blue-700 focus:outline-none transition-colors"
            />
          </div>

          <div
            role="group"
            aria-label="Filter articles by category"
            className="flex flex-wrap items-center gap-2"
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-10 px-3.5 py-2 rounded-md text-xs font-mono border transition-colors cursor-pointer ${
                    active
                      ? "bg-zinc-950 text-white border-zinc-950"
                      : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </search>

        {/* Results */}
        {filteredArticles.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-10 text-center max-w-lg mx-auto">
            <p className="font-display text-lg font-semibold text-zinc-950 mb-1.5">
              No matching articles found
            </p>
            <p className="text-sm text-zinc-600 mb-5">
              Try adjusting your search keywords or clearing the category filter.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-950 text-white text-xs font-medium hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredArticles.map((article) => (
              <article
                key={article.slug}
                className="bg-white border border-zinc-200 hover:border-zinc-400 rounded-xl p-6 flex flex-col justify-between gap-5 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 font-mono text-2xs text-zinc-500">
                    <span className="text-blue-700 uppercase tracking-wider">
                      {article.category}
                    </span>
                    <span className="tabular-nums">
                      {article.publishedAt} · {article.readTime}
                    </span>
                  </div>

                  <h2 className="font-display text-xl font-semibold text-zinc-950 leading-snug">
                    <Link
                      href={`/articles/${article.slug}`}
                      className="hover:text-blue-700 transition-colors"
                    >
                      {article.title}
                    </Link>
                  </h2>

                  <p className="text-sm text-zinc-600 leading-relaxed line-clamp-3">
                    {article.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-zinc-200 flex items-center justify-between gap-3">
                  <ul className="flex flex-wrap gap-1.5" aria-label="Article tags">
                    {article.tags.slice(0, 3).map((tag) => (
                      <li
                        key={tag}
                        className="px-2 py-0.5 rounded bg-zinc-50 border border-zinc-200 font-mono text-2xs text-zinc-700"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>

                  <Link
                    href={`/articles/${article.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 shrink-0 transition-colors"
                  >
                    <span>Read</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
