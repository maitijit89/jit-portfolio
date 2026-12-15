"use client";

import { motion, useReducedMotion } from "framer-motion";

interface StackRow {
  index: string;
  layer: string;
  scope: string;
  technologies: readonly string[];
}

const STACK_ROWS: readonly StackRow[] = [
  {
    index: "01",
    layer: "Frontend & Mobile",
    scope: "Interfaces, SSR & native clients",
    technologies: [
      "TypeScript",
      "React 19",
      "Next.js App Router",
      "Tailwind CSS v4",
      "Flutter",
      "Dart",
    ],
  },
  {
    index: "02",
    layer: "Backend & APIs",
    scope: "Services, RPC & orchestration",
    technologies: [
      "Node.js",
      "Go (Golang)",
      "Python",
      "FastAPI",
      "Express",
      "GraphQL",
    ],
  },
  {
    index: "03",
    layer: "Databases & State",
    scope: "Persistence, cache & ORM",
    technologies: ["Redis", "MongoDB", "Prisma"],
  },
  {
    index: "04",
    layer: "Cloud & Systems",
    scope: "Containers, OS & delivery",
    technologies: [
      "Docker",
      "Linux / AOSP",
      "Vercel",
      "GitHub Actions",
      "NGINX",
      "OpenTelemetry",
    ],
  },
];

export function Skills() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="py-16 sm:py-24 lg:py-28 px-4 sm:px-6 lg:px-8 bg-zinc-100/60"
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
              02 / Technical Stack
            </p>
            <h2
              id="skills-heading"
              className="font-display section-title font-semibold tracking-tight text-zinc-950"
            >
              Tools chosen for durability.
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed max-w-[36ch]">
              Strict separation across client rendering, service orchestration,
              persistence, and Linux/container runtimes.
            </p>
          </div>

          {/* Right structured spec matrix */}
          <div className="lg:col-span-8">
            <div className="bg-white border border-zinc-200 rounded-xl divide-y divide-zinc-200">
              {STACK_ROWS.map((row) => (
                <div
                  key={row.index}
                  className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
                >
                  <div className="md:col-span-4">
                    <div className="flex items-center gap-2 font-mono text-xs text-blue-700 tabular-nums">
                      <span>{row.index}</span>
                      <span className="text-zinc-300" aria-hidden="true">
                        /
                      </span>
                      <span className="text-zinc-500 uppercase tracking-wider text-2xs">
                        Layer
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-base font-semibold text-zinc-950">
                      {row.layer}
                    </h3>
                    <p className="text-xs text-zinc-500 mt-0.5">{row.scope}</p>
                  </div>

                  <ul
                    className="md:col-span-8 flex flex-wrap gap-2"
                    aria-label={`${row.layer} technologies`}
                  >
                    {row.technologies.map((tech) => (
                      <li
                        key={tech}
                        className="px-2.5 py-1 rounded-md bg-zinc-50 border border-zinc-200 font-mono text-xs text-zinc-800"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
