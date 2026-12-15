"use client";

import { useState } from "react";
import { ArrowUpRight, Github } from "lucide-react";

type FilterGroup = "All" | "Full-Stack" | "AI & Agents" | "Systems & Mobile";

interface Project {
  title: string;
  category: string;
  filterGroup: Exclude<FilterGroup, "All">;
  archSpec: string;
  description: string;
  technologies: string[];
  githubUrl: string;
  liveUrl?: string;
}

const FILTERS: readonly FilterGroup[] = [
  "All",
  "Full-Stack",
  "AI & Agents",
  "Systems & Mobile",
];

const FEATURED_PROJECTS: readonly Project[] = [
  {
    title: "PBC BCA Event Portal",
    category: "Full-Stack Web App",
    filterGroup: "Full-Stack",
    archSpec: "Next.js App Router · Dynamic Roster · Vercel",
    description:
      "An interactive university event management and participant registration portal engineered for the PBC BCA Department. Features automated attendee registration, real-time schedule tracking, and dynamic roster administration.",
    technologies: ["TypeScript", "React", "Next.js", "Tailwind CSS", "Vercel"],
    githubUrl: "https://github.com/maitijit89/PBC-BCA-Dep-Event-Portal",
    liveUrl: "https://pbc-bca-dep-event-portal.vercel.app",
  },
  {
    title: "JM-AI-Agent",
    category: "AI & Autonomous Systems",
    filterGroup: "AI & Agents",
    archSpec: "ReAct Orchestration · Tool Calling · Memory",
    description:
      "An autonomous AI Agent architecture capable of workflow execution, dynamic task decomposition, contextual reasoning, and intelligent tool orchestration utilizing advanced Large Language Model APIs.",
    technologies: ["Python", "AI Agents", "LLM APIs", "Automation", "NLP"],
    githubUrl: "https://github.com/maitijit89/JM-Ai-Agent-",
  },
  {
    title: "B-Map Navigation Backend",
    category: "Geospatial & REST API",
    filterGroup: "Systems & Mobile",
    archSpec: "FastAPI Engine · Route Graph · Flutter Client",
    description:
      "High-performance geospatial routing and navigation backend engine built to power a cross-platform Flutter map application. Provides low-latency route calculations, location querying, and secure RESTful endpoints.",
    technologies: ["Python", "FastAPI", "Flutter REST API", "Geospatial", "Backend"],
    githubUrl: "https://github.com/maitijit89/B-Map-Backend",
  },
  {
    title: "JM.-OS Custom Android",
    category: "Mobile OS Architecture",
    filterGroup: "Systems & Mobile",
    archSpec: "AOSP Build · Kernel Tuning · Shell Automation",
    description:
      "A customized Android-based operating system build engineered with debloated system components, optimized kernel configurations, and custom shell automation scripts for enhanced hardware control and performance.",
    technologies: ["Android AOSP", "Shell Scripting", "Linux Kernel", "ROM Optimization"],
    githubUrl: "https://github.com/maitijit89/JM.-OS",
  },
  {
    title: "Debjani Medical Platform",
    category: "Healthcare & Appointment Web",
    filterGroup: "Full-Stack",
    archSpec: "Clinical UI · Inquiry Flow · Responsive SPA",
    description:
      "A modern clinical consultation and doctor portfolio web platform designed for patient appointment inquiries, medical credentials showcase, and responsive clinical information delivery.",
    technologies: ["JavaScript", "React", "HTML5/CSS3", "Responsive UI"],
    githubUrl: "https://github.com/maitijit89/Debjani-web",
  },
  {
    title: "Gym & Fitness Club Hub",
    category: "Fitness & Club Management",
    filterGroup: "Full-Stack",
    archSpec: "TypeScript UI · Motion Physics · Liquid Glass",
    description:
      "A responsive gym and fitness club web application featuring interactive training program catalogs, membership tier showcases, trainer profiles, and modern liquid glass visual layouts.",
    technologies: ["TypeScript", "React", "Tailwind CSS", "Framer Motion", "Vite"],
    githubUrl: "https://github.com/maitijit89/gym-website",
  },
];

export function Projects() {
  const [activeFilter, setActiveFilter] = useState<FilterGroup>("All");

  const visibleProjects =
    activeFilter === "All"
      ? FEATURED_PROJECTS
      : FEATURED_PROJECTS.filter((project) => project.filterGroup === activeFilter);

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="py-16 sm:py-24 lg:py-28 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Swiss editorial header + underline filter controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-zinc-200 pb-6">
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-500">
              03 / Selected Work
            </p>
            <h2
              id="projects-heading"
              className="font-display section-title font-semibold tracking-tight text-zinc-950"
            >
              Production systems &amp; builds.
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-x-5 gap-y-2"
          >
            {FILTERS.map((filter) => {
              const isSelected = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveFilter(filter)}
                  className={`shrink-0 min-h-10 py-2 px-1 text-xs font-mono uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
                    isSelected
                      ? "border-blue-700 text-zinc-950 font-semibold"
                      : "border-transparent text-zinc-500 hover:text-zinc-900"
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        {/* Subgrid card layout: 4 direct regions per <article> align rows horizontally */}
        <div className="projects-grid">
          {visibleProjects.map((project) => (
            <article
              key={project.title}
              className="project-card-subgrid bg-white border border-zinc-200 hover:border-zinc-400 rounded-xl p-6 transition-colors"
            >
              {/* Region 1: Header */}
              <header className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-2xs uppercase tracking-wider text-zinc-500">
                    {project.category}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-zinc-950 leading-snug">
                    {project.title}
                  </h3>
                </div>
                {project.liveUrl && (
                  <span className="shrink-0 font-mono text-2xs uppercase tracking-wider px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                    Live
                  </span>
                )}
              </header>

              {/* Region 2: Architecture spec + summary */}
              <div className="space-y-2.5">
                <p className="font-mono text-xs text-blue-700 leading-snug">
                  {project.archSpec}
                </p>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  {project.description}
                </p>
              </div>

              {/* Region 3: Technology tags */}
              <ul
                className="flex flex-wrap gap-1.5 content-start"
                aria-label={`${project.title} stack`}
              >
                {project.technologies.map((tech) => (
                  <li
                    key={tech}
                    className="px-2 py-0.5 rounded bg-zinc-50 border border-zinc-200 font-mono text-2xs text-zinc-700"
                  >
                    {tech}
                  </li>
                ))}
              </ul>

              {/* Region 4: Action links */}
              <footer className="flex items-center gap-5 pt-4 border-t border-zinc-200 text-xs font-medium">
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-9 text-zinc-900 hover:text-blue-700 transition-colors"
                >
                  <Github className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Source</span>
                </a>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 min-h-9 text-blue-700 hover:text-blue-900 transition-colors"
                  >
                    <span>Deployment</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
