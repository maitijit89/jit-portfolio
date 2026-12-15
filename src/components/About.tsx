"use client";

import { motion, useReducedMotion } from "framer-motion";

const CAPABILITIES = [
  {
    index: "01",
    title: "Backend & Distributed Systems",
    detail:
      "Designing event-driven services in Node.js, Go, and Python (FastAPI) with explicit failure boundaries, idempotent workflows, and tuned MongoDB/Redis persistence.",
  },
  {
    index: "02",
    title: "Frontend & Mobile Engineering",
    detail:
      "Shipping accessible TypeScript web interfaces with Next.js App Router and deterministic 60fps cross-platform applications with Flutter and Dart.",
  },
  {
    index: "03",
    title: "AI Workflows & Tool Orchestration",
    detail:
      "Building practical agent runtimes, schema-validated tool calling, and containerized CI/CD delivery pipelines rather than fragile prompt wrappers.",
  },
] as const;

const METRICS = [
  { value: "50+", label: "Shipped systems & tools" },
  { value: "20+", label: "Client & team deliveries" },
  { value: "5+", label: "Years writing software" },
  { value: "20+", label: "Production technologies" },
] as const;

export function About() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="py-16 sm:py-24 lg:py-28 px-4 sm:px-6 lg:px-8"
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.4 }}
        className="max-w-6xl mx-auto"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Left index column */}
          <div className="lg:col-span-4 space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-500">
              01 / About
            </p>
            <h2
              id="about-heading"
              className="font-display section-title font-semibold tracking-tight text-zinc-950"
            >
              Architecture before decoration.
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed max-w-[36ch]">
              Focused on software that remains understandable to the next engineer who opens
              the repository.
            </p>
          </div>

          {/* Right editorial column */}
          <div className="lg:col-span-8 space-y-10">
            <div className="max-w-[68ch] space-y-4 text-base sm:text-[17px] text-zinc-700 leading-relaxed">
              <p>
                Over the past five years, I&apos;ve built software across the full delivery
                stack — from geospatial REST backends and AOSP device builds to clinical
                web portals and autonomous LLM tool orchestrators.
              </p>
              <p>
                My workflow starts with data flow, failure modes, and latency budgets before
                touching visual polish. Whether writing Go workers, structuring Next.js
                Server Components, or profiling Flutter frame timings, I favor boring,
                verifiable engineering over unnecessary abstraction.
              </p>
            </div>

            {/* Hairline capability rows */}
            <div className="border-y border-zinc-200 divide-y divide-zinc-200">
              {CAPABILITIES.map((cap) => (
                <div
                  key={cap.index}
                  className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
                >
                  <div className="sm:col-span-5 flex items-baseline gap-3">
                    <span className="font-mono text-xs text-blue-700 tabular-nums shrink-0">
                      {cap.index}
                    </span>
                    <h3 className="font-display text-base font-semibold text-zinc-950">
                      {cap.title}
                    </h3>
                  </div>
                  <p className="sm:col-span-7 text-sm text-zinc-600 leading-relaxed">
                    {cap.detail}
                  </p>
                </div>
              ))}
            </div>

            {/* Shared architectural grid metrics (gap-px prevents double borders) */}
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-zinc-200 border border-zinc-200 rounded-xl overflow-hidden">
              {METRICS.map((metric) => (
                <div key={metric.label} className="bg-white p-4 sm:p-5">
                  <dt className="font-mono text-2xs uppercase tracking-wider text-zinc-500 leading-snug">
                    {metric.label}
                  </dt>
                  <dd className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-zinc-950 tabular-nums">
                    {metric.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
