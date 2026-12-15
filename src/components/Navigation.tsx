"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Search } from "lucide-react";
import { useCommandPalette } from "@/components/CommandPalette";

interface NavItem {
  label: string;
  sectionId?: string;
  href: { pathname: "/" | "/articles"; hash?: string };
}

const NAV_ITEMS: NavItem[] = [
  { label: "About", sectionId: "about", href: { pathname: "/", hash: "about" } },
  { label: "Stack", sectionId: "skills", href: { pathname: "/", hash: "skills" } },
  { label: "Work", sectionId: "projects", href: { pathname: "/", hash: "projects" } },
  { label: "Writing", href: { pathname: "/articles" } },
  { label: "Contact", sectionId: "contact", href: { pathname: "/", hash: "contact" } },
];

export function Navigation() {
  const pathname = usePathname();
  const { setOpen: setCommandOpen } = useCommandPalette();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => {
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        setScrolled(window.scrollY > 12);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (pathname !== "/") return;
    const sections = document.querySelectorAll("section[id]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-20% 0px -55% 0px" }
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const isItemActive = (item: NavItem) => {
    if (item.href.pathname === "/articles") {
      return pathname.startsWith("/articles");
    }
    return pathname === "/" && activeSection === item.sectionId;
  };

  return (
    <header>
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to content
      </a>
      <nav
        aria-label="Primary"
        className={`fixed top-0 left-0 right-0 z-50 pt-[env(safe-area-inset-top,0px)] transition-colors duration-200 ${
          scrolled || isOpen
            ? "bg-[#fafaf9]/92 backdrop-blur-md border-b border-zinc-200"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <div className="container mx-auto h-14 px-4 flex items-center justify-between gap-4">
          {/* Wordmark */}
          <Link
            href="/"
            className="font-display font-semibold text-base tracking-tight text-zinc-950 hover:text-blue-700 transition-colors"
            onClick={(e) => {
              if (pathname === "/") {
                e.preventDefault();
                window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
              }
            }}
          >
            Jit Maiti
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-4 lg:gap-6">
            <ul className="flex items-center gap-4 lg:gap-5">
              {NAV_ITEMS.map((item) => {
                const isActive = isItemActive(item);
                return (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className={`text-sm transition-colors py-2 border-b-2 ${
                        isActive
                          ? "text-zinc-950 font-medium border-blue-700"
                          : "text-zinc-600 hover:text-zinc-950 border-transparent"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-2 lg:gap-2.5 pl-3 border-l border-zinc-200">
              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                aria-label="Open quick command menu"
                className="inline-flex items-center gap-1.5 min-h-9 px-2.5 py-1.5 rounded-md bg-white hover:bg-zinc-50 border border-zinc-200 hover:border-zinc-300 text-xs font-mono text-zinc-600 transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 text-zinc-500" aria-hidden="true" />
                <span>⌘K</span>
              </button>

              <Link
                href={{ pathname: "/", hash: "contact" }}
                className="inline-flex items-center min-h-9 px-3.5 py-1.5 rounded-md bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-medium transition-colors"
              >
                Get in touch
              </Link>
            </div>
          </div>

          {/* Mobile Controls (44x44 minimum touch targets) */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Search portfolio"
              className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-md bg-white border border-zinc-200 text-zinc-700 cursor-pointer"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-md bg-white border border-zinc-200 text-zinc-900 cursor-pointer"
              onClick={() => setIsOpen(!isOpen)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              aria-controls="mobile-nav-menu"
            >
              {isOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {isOpen && (
          <div
            id="mobile-nav-menu"
            className="md:hidden bg-[#fafaf9] border-b border-zinc-200 px-4 py-3 space-y-1 max-h-[calc(100dvh-3.5rem)] overflow-y-auto"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = isItemActive(item);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center min-h-11 px-3 rounded-md text-sm transition-colors ${
                    isActive
                      ? "bg-zinc-900/5 text-zinc-950 font-semibold"
                      : "text-zinc-700 hover:bg-zinc-900/4"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-2">
              <Link
                href={{ pathname: "/", hash: "contact" }}
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center w-full min-h-11 px-3 rounded-md bg-zinc-950 text-white text-sm font-medium"
              >
                Get in touch
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
