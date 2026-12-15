"use client";

import Link from "next/link";
import { ArrowUp, Github, Mail, Instagram, Linkedin } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { Skills } from "@/components/Skills";
import { Projects } from "@/components/Projects";
import { WritingSection } from "@/components/WritingSection";
import { Contact } from "@/components/Contact";
import { ScrollProgressBar } from "@/components/ScrollProgressBar";

const FOOTER_SOCIALS = [
  { icon: Github, href: "https://github.com/maitijit89", label: "GitHub" },
  {
    icon: Linkedin,
    href: "https://www.linkedin.com/in/debjit-maiti-307269347",
    label: "LinkedIn",
  },
  { icon: Mail, href: "mailto:maitidebjit2@gmail.com", label: "Email" },
  {
    icon: Instagram,
    href: "https://www.instagram.com/jit.kumar.207",
    label: "Instagram",
  },
] as const;

const FOOTER_MONOGRAM = `┌─[ JM // ARCHITECTURAL INDEX ]─┐
│  SYS · API · WEB · MOBILE     │
└───────────────────────────────┘`;

export function HomeClient() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  };

  return (
    <div className="relative min-h-screen bg-[#fafaf9] text-zinc-950">
      <ScrollProgressBar />
      <Navigation />

      <main id="main-content" tabIndex={-1}>
        <Hero />

        <About />

        <div className="border-t border-zinc-200" aria-hidden="true" />

        <Skills />

        <div className="border-t border-zinc-200" aria-hidden="true" />

        <Projects />

        <div className="border-t border-zinc-200" aria-hidden="true" />

        <WritingSection />

        <div className="border-t border-zinc-200" aria-hidden="true" />

        <Contact />
      </main>

      <footer className="border-t border-zinc-200 bg-white pt-12 pb-24 sm:pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-full overflow-x-auto">
              <button
                type="button"
                onClick={scrollToTop}
                className="text-left cursor-pointer group"
                aria-label="Scroll back to top"
              >
                <pre
                  aria-hidden="true"
                  className="ascii-pre text-[10px] sm:text-[10.5px] leading-tight text-zinc-500 group-hover:text-zinc-900 transition-colors"
                >
                  {FOOTER_MONOGRAM}
                </pre>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {FOOTER_SOCIALS.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg bg-zinc-50 border border-zinc-200 hover:border-zinc-400 text-zinc-600 hover:text-zinc-950 transition-colors"
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </a>
                );
              })}

              <button
                type="button"
                onClick={scrollToTop}
                className="ml-1 min-h-11 inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-white border border-zinc-200 hover:border-zinc-400 text-xs font-medium text-zinc-700 hover:text-zinc-950 transition-colors cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Top</span>
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-zinc-500">
            <nav
              aria-label="Footer"
              className="flex flex-wrap items-center gap-x-5 gap-y-2 text-zinc-600"
            >
              <Link
                href="/articles"
                className="hover:text-zinc-950 transition-colors"
              >
                Articles
              </Link>
              <Link
                href="/privacy"
                className="hover:text-zinc-950 transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="hover:text-zinc-950 transition-colors"
              >
                Terms of Service
              </Link>
              <Link
                href={{ pathname: "/", hash: "contact" }}
                className="hover:text-zinc-950 transition-colors"
              >
                Contact
              </Link>
            </nav>

            <p className="font-mono text-2xs text-zinc-500">
              © {new Date().getFullYear()} Jit Maiti · Next.js &amp; TypeScript
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
