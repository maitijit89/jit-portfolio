"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { AsciiSystemCard } from "./AsciiSystemCard";
import { CopyButton } from "./CopyButton";
import { useIsMobile } from "@/hooks/useMobile";

const Canvas3D = dynamic(
  () => import("./Canvas3D").then((mod) => mod.Canvas3D),
  { ssr: false }
);

export function Hero() {
  const isMobile = useIsMobile();
  const prefersReducedMotion = useReducedMotion();

  const enterTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="relative blueprint-grid border-b border-zinc-200 min-h-[calc(100dvh-3.5rem)] pt-20 pb-14 sm:pt-28 sm:pb-24 px-4 sm:px-6 lg:px-8 overflow-x-clip flex items-center"
    >
      {/* Subtle monochrome architectural wireframe canvas on capable desktop viewports */}
      {!isMobile && !prefersReducedMotion && (
        <div
          className="pointer-events-none fixed sm:absolute inset-0 z-0 opacity-90"
          aria-hidden="true"
        >
          <Canvas3D />
        </div>
      )}

      <div className="relative z-10 w-full max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Primary editorial column */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={enterTransition}
            className="lg:col-span-7 space-y-7"
          >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-zinc-600">
              <span className="inline-flex items-center gap-2 text-zinc-900 font-medium">
                <span
                  className="w-2 h-2 rounded-full bg-emerald-600 shrink-0"
                  aria-hidden="true"
                />
                Available for engineering roles
              </span>
              <span className="text-zinc-300" aria-hidden="true">
                /
              </span>
              <span>Kolkata, IN · UTC+5:30</span>
            </div>

            <div className="space-y-4">
              <h1
                id="hero-heading"
                className="font-display hero-title font-semibold tracking-tight text-zinc-950"
              >
                Full-stack systems engineered for clarity and speed.
              </h1>

              <p className="max-w-[60ch] text-base sm:text-lg text-zinc-600 leading-relaxed">
                I&apos;m Jit Maiti — a software engineer building distributed Node.js and Go
                backends, Next.js web applications, and cross-platform Flutter clients.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#projects"
                className="inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 rounded-lg bg-zinc-950 text-white hover:bg-zinc-800 text-sm font-medium transition-colors"
              >
                <span>View selected work</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <Link
                href="/articles"
                className="inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 rounded-lg bg-white border border-zinc-200 hover:border-zinc-400 text-zinc-900 text-sm font-medium transition-colors"
              >
                <span>Engineering notes</span>
                <ArrowUpRight className="w-4 h-4 text-zinc-500" aria-hidden="true" />
              </Link>

              <CopyButton
                text="maitidebjit2@gmail.com"
                label="maitidebjit2@gmail.com"
                ariaLabel="Copy email address maitidebjit2@gmail.com"
                className="min-h-11"
              />
            </div>

            {/* Technical spec strip */}
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-6 border-t border-zinc-200">
              <div>
                <dt className="font-mono text-2xs uppercase tracking-[0.14em] text-zinc-500">
                  Primary Stack
                </dt>
                <dd className="mt-1 text-sm font-medium text-zinc-900">
                  Next.js · Node.js · Go
                </dd>
              </div>
              <div>
                <dt className="font-mono text-2xs uppercase tracking-[0.14em] text-zinc-500">
                  Domain Focus
                </dt>
                <dd className="mt-1 text-sm font-medium text-zinc-900">
                  APIs · Agents · Mobile
                </dd>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <dt className="font-mono text-2xs uppercase tracking-[0.14em] text-zinc-500">
                  Production Target
                </dt>
                <dd className="mt-1 font-mono text-sm font-medium text-zinc-900 tabular-nums">
                  &lt; 50ms p95 · 99.9% SLA
                </dd>
              </div>
            </dl>
          </motion.div>

          {/* Architectural blueprint spec panel */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }
            }
            className="lg:col-span-5"
          >
            <AsciiSystemCard />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
