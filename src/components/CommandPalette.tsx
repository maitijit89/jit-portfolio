"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import {
  Search,
  X,
  ArrowRight,
  FileText,
  Compass,
  Mail,
  Github,
  Linkedin,
  Shield,
  Scale,
  Check,
  MessageSquare,
} from "lucide-react";
import { ARTICLES } from "@/data/articles";
import { usePortfolioChatbot } from "@/components/PortfolioChatbot";
import { toast } from "sonner";

type CommandAction =
  | { type: "route"; href: Route | { pathname: "/"; hash: string } }
  | { type: "external"; url: string }
  | { type: "copy-email" }
  | { type: "open-chat" };

interface CommandItem {
  id: string;
  group: "Navigation" | "Articles" | "Actions";
  title: string;
  subtitle: string;
  keywords: string;
  icon: typeof Compass;
  action: CommandAction;
}

const STATIC_COMMANDS: CommandItem[] = [
  {
    id: "nav-home",
    group: "Navigation",
    title: "Overview / Hero",
    subtitle: "Jump to the top of the portfolio",
    keywords: "home top hero intro",
    icon: Compass,
    action: { type: "route", href: "/" },
  },
  {
    id: "nav-about",
    group: "Navigation",
    title: "About & Experience",
    subtitle: "Backend expertise, frontend mastery & stats",
    keywords: "about bio experience stats",
    icon: Compass,
    action: { type: "route", href: { pathname: "/", hash: "about" } },
  },
  {
    id: "nav-skills",
    group: "Navigation",
    title: "Skills & Technologies",
    subtitle: "Next.js, Node.js, Flutter, Databases, Cloud",
    keywords: "skills tech stack typescript flutter nodejs docker",
    icon: Compass,
    action: { type: "route", href: { pathname: "/", hash: "skills" } },
  },
  {
    id: "nav-projects",
    group: "Navigation",
    title: "Featured Projects",
    subtitle: "Open-source & production systems from GitHub",
    keywords: "projects github portfolio ai agent b-map",
    icon: Compass,
    action: { type: "route", href: { pathname: "/", hash: "projects" } },
  },
  {
    id: "nav-writing",
    group: "Navigation",
    title: "Engineering Writing",
    subtitle: "Architecture notes and deep dives",
    keywords: "writing articles notes blog architecture",
    icon: Compass,
    action: { type: "route", href: { pathname: "/", hash: "writing" } },
  },
  {
    id: "nav-contact",
    group: "Navigation",
    title: "Contact & Hire Me",
    subtitle: "Send a message or connect on social channels",
    keywords: "contact email hire freelance",
    icon: Compass,
    action: { type: "route", href: { pathname: "/", hash: "contact" } },
  },
  {
    id: "articles-all",
    group: "Articles",
    title: "All Engineering Articles",
    subtitle: "Technical case studies & architecture guides",
    keywords: "articles blog engineering publications",
    icon: FileText,
    action: { type: "route", href: "/articles" },
  },
  ...ARTICLES.map((article) => ({
    id: `article-${article.slug}`,
    group: "Articles" as const,
    title: article.title,
    subtitle: `${article.category} · ${article.readTime}`,
    keywords: `${article.category} ${article.tags.join(" ")}`,
    icon: FileText,
    action: {
      type: "route" as const,
      href: `/articles/${article.slug}` as Route,
    },
  })),
  {
    id: "action-assistant",
    group: "Actions",
    title: "Ask Portfolio Assistant",
    subtitle: "Open the AI Q&A assistant grounded in Jit's work",
    keywords: "chat chatbot ai assistant ask question help",
    icon: MessageSquare,
    action: { type: "open-chat" },
  },
  {
    id: "action-copy-email",
    group: "Actions",
    title: "Copy Email Address",
    subtitle: "maitidebjit2@gmail.com",
    keywords: "copy email mail contact",
    icon: Mail,
    action: { type: "copy-email" },
  },
  {
    id: "action-github",
    group: "Actions",
    title: "Open GitHub Profile",
    subtitle: "github.com/maitijit89",
    keywords: "github repositories open source",
    icon: Github,
    action: { type: "external", url: "https://github.com/maitijit89" },
  },
  {
    id: "action-linkedin",
    group: "Actions",
    title: "Open LinkedIn Profile",
    subtitle: "Connect professionally on LinkedIn",
    keywords: "linkedin profile connect",
    icon: Linkedin,
    action: {
      type: "external",
      url: "https://www.linkedin.com/in/debjit-maiti-307269347",
    },
  },
  {
    id: "action-privacy",
    group: "Actions",
    title: "Privacy Policy",
    subtitle: "View privacy policy & compliance details",
    keywords: "privacy policy gdpr ccpa",
    icon: Shield,
    action: { type: "route", href: "/privacy" },
  },
  {
    id: "action-terms",
    group: "Actions",
    title: "Terms of Service",
    subtitle: "View site usage terms",
    keywords: "terms service legal",
    icon: Scale,
    action: { type: "route", href: "/terms" },
  },
];

interface CommandPaletteContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
}

const CommandPaletteContext = createContext<CommandPaletteContextValue | null>(
  null
);

export function useCommandPalette() {
  const ctx = useContext(CommandPaletteContext);
  if (!ctx) {
    throw new Error(
      "useCommandPalette must be used within CommandPaletteProvider"
    );
  }
  return ctx;
}

export function CommandPaletteProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  const toggle = useCallback(() => {
    setOpen((prev) => !prev);
  }, []);

  const value = useMemo(() => ({ open, setOpen, toggle }), [open, toggle]);

  return (
    <CommandPaletteContext.Provider value={value}>
      {children}
      <CommandPalette open={open} onOpenChange={setOpen} />
    </CommandPaletteContext.Provider>
  );
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();
  const { setOpen: setChatbotOpen } = usePortfolioChatbot();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [emailCopied, setEmailCopied] = useState(false);

  const closeDialog = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  const executeItem = useCallback(
    async (item: CommandItem) => {
      if (item.action.type === "route") {
        closeDialog();
        if (typeof item.action.href === "string") {
          router.push(item.action.href);
        } else {
          router.push(`/#${item.action.href.hash}`);
        }
        return;
      }

      if (item.action.type === "external") {
        closeDialog();
        window.open(item.action.url, "_blank", "noopener,noreferrer");
        return;
      }

      if (item.action.type === "open-chat") {
        closeDialog();
        setChatbotOpen(true);
        return;
      }

      try {
        await navigator.clipboard.writeText("maitidebjit2@gmail.com");
        setEmailCopied(true);
        toast.success("Copied maitidebjit2@gmail.com");
        setTimeout(() => {
          setEmailCopied(false);
          closeDialog();
        }, 600);
      } catch {
        toast.error("Unable to copy email");
      }
    },
    [closeDialog, router, setChatbotOpen]
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return STATIC_COMMANDS;
    return STATIC_COMMANDS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [query]);

  const groupedItems = useMemo(() => {
    const groups: Record<string, CommandItem[]> = {};
    for (const item of filteredItems) {
      if (!groups[item.group]) groups[item.group] = [];
      groups[item.group].push(item);
    }
    return Object.entries(groups);
  }, [filteredItems]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const handleGlobalKeyDown = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [onOpenChange, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      setQuery("");
      setSelectedIndex(0);
      onOpenChange(false);
    };
    dialog.addEventListener("close", handleClose);

    let cleanupPointer: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) dialog.close();
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      cleanupPointer = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupPointer?.();
    };
  }, [onOpenChange]);

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (filteredItems.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filteredItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex(
        (prev) => (prev - 1 + filteredItems.length) % filteredItems.length
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filteredItems[selectedIndex] ?? filteredItems[0];
      if (target) void executeItem(target);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby="cmd-palette-title"
      className="m-auto w-[calc(100%-2rem)] max-w-xl rounded-xl border border-zinc-200 bg-white p-0 text-zinc-950 shadow-2xl overflow-hidden"
    >
      <h1 id="cmd-palette-title" className="visually-hidden">
        Quick Command Palette
      </h1>

      <search className="flex items-center gap-3 px-4 py-3.5 border-b border-zinc-200">
        <Search
          className="w-4 h-4 text-blue-700 shrink-0"
          aria-hidden="true"
        />
        <label htmlFor="cmd-palette-search" className="visually-hidden">
          Search portfolio navigation, articles, and actions
        </label>
        <input
          ref={inputRef}
          id="cmd-palette-search"
          type="search"
          autoFocus
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedIndex(0);
          }}
          onKeyDown={handleInputKeyDown}
          placeholder="Jump to section, article, or action..."
          className="w-full bg-transparent text-sm sm:text-base text-zinc-950 placeholder:text-zinc-400 focus:outline-none"
        />
        <button
          type="button"
          onClick={closeDialog}
          aria-label="Close command palette"
          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-zinc-100 hover:bg-zinc-200 text-xs font-mono text-zinc-600 transition-colors cursor-pointer shrink-0"
        >
          <span className="hidden sm:inline">Esc</span>
          <X className="w-3.5 h-3.5 sm:hidden" aria-hidden="true" />
        </button>
      </search>

      <div className="max-h-88 overflow-y-auto p-2 space-y-3">
        {filteredItems.length === 0 ? (
          <div className="py-10 text-center text-sm text-zinc-500">
            No matching commands for &ldquo;{query}&rdquo;.
          </div>
        ) : (
          groupedItems.map(([group, groupItems]) => (
            <div key={group}>
              <div className="px-3 py-1 font-mono text-2xs font-medium uppercase tracking-wider text-zinc-500">
                {group}
              </div>
              <ul className="space-y-0.5">
                {groupItems.map((item) => {
                  const isCopyCopied =
                    item.id === "action-copy-email" && emailCopied;
                  const Icon = isCopyCopied ? Check : item.icon;
                  const displayTitle = isCopyCopied
                    ? "Email Copied to Clipboard"
                    : item.title;
                  const globalIdx = filteredItems.indexOf(item);
                  const isActive = globalIdx === selectedIndex;

                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onMouseEnter={() => setSelectedIndex(globalIdx)}
                        onClick={() => void executeItem(item)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                          isActive
                            ? "bg-zinc-100 text-zinc-950"
                            : "text-zinc-700 hover:bg-zinc-50"
                        }`}
                      >
                        <div
                          aria-hidden="true"
                          className={`p-2 rounded-md border shrink-0 ${
                            isActive
                              ? "bg-blue-700 border-blue-700 text-white"
                              : "bg-zinc-50 border-zinc-200 text-zinc-600"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium truncate">
                            {displayTitle}
                          </div>
                          <div className="text-xs text-zinc-500 truncate">
                            {item.subtitle}
                          </div>
                        </div>
                        <ArrowRight
                          className={`w-4 h-4 shrink-0 transition-transform ${
                            isActive
                              ? "text-blue-700 translate-x-0.5"
                              : "text-zinc-300"
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </div>

      <div className="px-4 py-2.5 border-t border-zinc-200 bg-zinc-50 flex items-center justify-between text-2xs font-mono text-zinc-500">
        <span>↑↓ navigate · ↵ select</span>
        <span>JM // ⌘K</span>
      </div>
    </dialog>
  );
}
