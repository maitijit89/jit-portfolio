import type { Metadata } from "next";
import { ArticlesClient } from "@/components/ArticlesClient";
import { ARTICLES } from "@/data/articles";

export const metadata: Metadata = {
  title: "Engineering Articles & Architecture",
  description:
    "In-depth guides, distributed systems design, mobile optimization, and AI agent architectures based on real-world production engineering experience.",
  openGraph: {
    title: "Engineering Articles & Architecture | Jit Maiti",
    description:
      "In-depth technical case studies and architectural guides across Node.js, Golang, Flutter, AI Agents, and Web Performance.",
    type: "website",
  },
};

export default function ArticlesPage() {
  return <ArticlesClient articles={ARTICLES} />;
}
