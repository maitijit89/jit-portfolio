"use client";

import { useState, useRef, type KeyboardEvent } from "react";
import { CopyButton } from "./CopyButton";

type TabId = "profile" | "topology" | "stack";

interface SchematicTab {
  id: TabId;
  label: string;
  specRef: string;
  ascii: string;
  accessibleSummary: string;
}

const PROFILE_ASCII = `     ██╗██╗████████╗    ███╗   ███╗ █████╗ ██╗████████╗██╗
     ██║██║╚══██╔══╝    ████╗ ████║██╔══██╗██║╚══██╔══╝██║
     ██║██║   ██║       ██╔████╔██║███████║██║   ██║   ██║
██   ██║██║   ██║       ██║╚██╔╝██║██╔══██║██║   ██║   ██║
╚█████╔╝██║   ██║       ██║ ╚═╝ ██║██║  ██║██║   ██║   ██║
 ╚════╝ ╚═╝   ╚═╝       ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝   ╚═╝   ╚═╝

+--------------------------------------------------------+
|  ENGINEER   Jit Maiti · Full-Stack & Mobile Systems    |
|  CORE       Next.js · Node.js · TypeScript · Flutter   |
|  SCALE      5+ Years Production  |  50+ Shipped Builds |
|  STATUS     Available for full-time & select contracts |
+--------------------------------------------------------+`;

const TOPOLOGY_ASCII = `+---------------+       +---------------+       +---------------+
|  Web / Mobile |──────▶|  API Gateway  |──────▶|  Core Workers |
| Next · Flutter| HTTPS | Node · TS · Go|  gRPC |  AI · Queues  |
+---------------+       +-------+-------+       +-------+-------+
                                │                       │
                                ▼                       ▼
                       +-----------------+     +----------------+
                       | Redis Cache/Pub |     | MongoDB + S3   |
                       +-----------------+     +----------------+

edge: <15ms p95  ·  contracts: zod/grpc  ·  retries: exp-backoff`;

const STACK_ASCII = `jit-maiti/
├── web-and-mobile/
│   ├── next.js (app router · rsc · ssr)
│   ├── react-native & flutter (120hz)
│   └── typescript & tailwind css v4
├── backend-and-data/
│   ├── node.js · express · fastapi
│   └── redis · mongodb · prisma
└── infrastructure/
    └── aws · gcp · docker · kubernetes · ci/cd`;

const TABS: SchematicTab[] = [
  {
    id: "profile",
    label: "profile.txt",
    specRef: "SPEC-01 // ENGINEER OVERVIEW",
    ascii: PROFILE_ASCII,
    accessibleSummary:
      "Jit Maiti profile: Full-Stack & Mobile Systems Engineer focused on Next.js, Node.js, TypeScript, and Flutter. 5+ years of production experience and 50+ shipped builds.",
  },
  {
    id: "topology",
    label: "topology.txt",
    specRef: "SPEC-02 // SYSTEM ARCHITECTURE",
    ascii: TOPOLOGY_ASCII,
    accessibleSummary:
      "System architecture diagram: Web and Mobile clients connect via HTTPS to an API Gateway in Node, TypeScript, and Go, calling Core Workers for AI and queues over gRPC, backed by Redis and MongoDB with S3.",
  },
  {
    id: "stack",
    label: "stack.txt",
    specRef: "SPEC-03 // DIRECTORY MAP",
    ascii: STACK_ASCII,
    accessibleSummary:
      "Technical stack tree across web and mobile (Next.js, React Native, Flutter, TypeScript, Tailwind CSS v4), backend and data (Node.js, Express, FastAPI, Redis, MongoDB, Prisma), and infrastructure (AWS, GCP, Docker, Kubernetes, CI/CD).",
  },
];

export function AsciiSystemCard() {
  const [activeId, setActiveId] = useState<TabId>("profile");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeTab = TABS.find((t) => t.id === activeId) ?? TABS[0];

  const handleTabKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex = index;
    if (e.key === "ArrowRight") {
      nextIndex = (index + 1) % TABS.length;
    } else if (e.key === "ArrowLeft") {
      nextIndex = (index - 1 + TABS.length) % TABS.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = TABS.length - 1;
    } else {
      return;
    }
    e.preventDefault();
    const nextTab = TABS[nextIndex];
    setActiveId(nextTab.id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-[0_1px_3px_rgba(9,9,11,0.05),0_12px_32px_-12px_rgba(9,9,11,0.07)] w-full">
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-zinc-200 bg-zinc-50/70">
        <span className="text-[11px] font-mono font-medium text-zinc-500 tracking-wide truncate">
          {activeTab.specRef}
        </span>
        <CopyButton text={activeTab.ascii} label="Copy" />
      </div>

      {/* Single-Row Tablist */}
      <div
        role="tablist"
        aria-label="Engineering schematics"
        className="flex flex-nowrap overflow-x-auto border-b border-zinc-200 bg-white px-2"
      >
        {TABS.map((tab, idx) => {
          const isSelected = tab.id === activeId;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveId(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`shrink-0 min-h-10 px-3 py-2 text-xs font-mono transition-colors cursor-pointer border-b-2 ${
                isSelected
                  ? "text-blue-700 font-semibold border-blue-700"
                  : "text-zinc-500 hover:text-zinc-900 border-transparent"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Schematic Panels */}
      <div className="p-4 sm:p-5 bg-zinc-50/40">
        {TABS.map((tab) => {
          const isSelected = tab.id === activeId;
          return (
            <div
              key={tab.id}
              role="tabpanel"
              aria-labelledby={`tab-${tab.id}`}
              hidden={!isSelected}
              tabIndex={isSelected ? 0 : undefined}
              className="focus-visible:outline-none"
            >
              <p className="visually-hidden">{tab.accessibleSummary}</p>

              <div
                role="region"
                aria-label={`${tab.specRef} ASCII schematic`}
                tabIndex={0}
                className="overflow-x-auto ascii-scroll pb-1 rounded focus-visible:outline-2 focus-visible:outline-blue-700"
              >
                <pre
                  aria-hidden="true"
                  className="ascii-pre text-[8.5px] sm:text-[10.5px] lg:text-[9.25px] xl:text-[10.5px] text-zinc-800 select-all whitespace-pre"
                >
                  {tab.ascii}
                </pre>
              </div>
            </div>
          );
        })}
      </div>

      {/* Blueprint Footer */}
      <div className="px-4 py-2 border-t border-zinc-200 bg-white flex items-center justify-between text-[11px] font-mono text-zinc-500">
        <span>ASCII · UTF-8</span>
        <span>REV 2026.12</span>
      </div>
    </div>
  );
}
