"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import type { Route } from "next";
import {
  MessageSquare,
  RotateCcw,
  Send,
  Square,
  X,
} from "lucide-react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface PortfolioChatbotContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
}

const PortfolioChatbotContext =
  createContext<PortfolioChatbotContextValue | null>(null);

export function usePortfolioChatbot() {
  const ctx = useContext(PortfolioChatbotContext);
  if (!ctx) {
    throw new Error(
      "usePortfolioChatbot must be used within PortfolioChatbotProvider"
    );
  }
  return ctx;
}

const SUGGESTED_PROMPTS = [
  "Which backend & distributed systems has Jit shipped?",
  "How does JM-AI-Agent handle tool orchestration?",
  "Summarize Jit's technical articles and how to contact him.",
] as const;

const ALLOWED_HASHES = new Set([
  "#hero",
  "#about",
  "#skills",
  "#projects",
  "#writing",
  "#contact",
]);

function isSafeExternalHttpsUrl(candidate: string): boolean {
  try {
    const parsed = new URL(candidate);
    return (
      parsed.protocol === "https:" &&
      !parsed.username &&
      !parsed.password &&
      parsed.hostname.includes(".")
    );
  } catch {
    return false;
  }
}

function renderInlineFormatting(text: string): ReactNode[] {
  const tokens = text.split(
    /(\*\*[^*]+\*\*|`[^`]+`|https:\/\/[^\s),\]<>'"`]+|\/articles\/[a-z0-9-]+|\/articles\b|\/privacy\b|\/terms\b|#[a-z-]+\b)/g
  );

  return tokens.map((token, idx) => {
    if (!token) return null;

    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-zinc-950">
          {token.slice(2, -2)}
        </strong>
      );
    }

    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return (
        <code
          key={idx}
          className="px-1 py-0.5 rounded bg-zinc-100 border border-zinc-200 font-mono text-[0.85em] text-blue-700"
        >
          {token.slice(1, -1)}
        </code>
      );
    }

    if (token.startsWith("https://")) {
      const cleanUrl = token.replace(/[.;:!?]+$/, "");
      const suffix = token.slice(cleanUrl.length);
      if (!isSafeExternalHttpsUrl(cleanUrl)) {
        return token;
      }
      return (
        <span key={idx}>
          <a
            href={cleanUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-700 underline underline-offset-2 hover:text-blue-900 break-all"
          >
            {cleanUrl}
          </a>
          {suffix}
        </span>
      );
    }

    if (
      token.startsWith("/articles") ||
      token === "/privacy" ||
      token === "/terms"
    ) {
      return (
        <Link
          key={idx}
          href={token as Route}
          className="text-blue-700 underline underline-offset-2 hover:text-blue-900 font-medium"
        >
          {token}
        </Link>
      );
    }

    if (ALLOWED_HASHES.has(token)) {
      return (
        <Link
          key={idx}
          href={{ pathname: "/", hash: token.slice(1) }}
          className="text-blue-700 underline underline-offset-2 hover:text-blue-900 font-medium"
        >
          {token}
        </Link>
      );
    }

    return token;
  });
}

function renderAssistantContent(content: string): ReactNode {
  const blocks = content.split(/\n{2,}/);
  return blocks.map((block, blockIdx) => {
    const lines = block.split("\n");
    const isList = lines.every(
      (line) => /^[-*]\s+/.test(line.trim()) || /^\d+\.\s+/.test(line.trim())
    );

    if (isList) {
      return (
        <ul key={blockIdx} className="space-y-1.5 pl-4 list-disc marker:text-blue-700">
          {lines.map((line, lineIdx) => (
            <li key={lineIdx} className="leading-relaxed">
              {renderInlineFormatting(
                line.trim().replace(/^([-*]|\d+\.)\s+/, "")
              )}
            </li>
          ))}
        </ul>
      );
    }

    return (
      <p key={blockIdx} className="leading-relaxed whitespace-pre-wrap">
        {renderInlineFormatting(block)}
      </p>
    );
  });
}

export function PortfolioChatbotProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  const toggle = useCallback(() => {
    setOpen((prev) => !prev);
  }, []);

  const value = useMemo(() => ({ open, setOpen, toggle }), [open, toggle]);

  return (
    <PortfolioChatbotContext.Provider value={value}>
      {children}
      <PortfolioChatbotWidget open={open} onOpenChange={setOpen} />
    </PortfolioChatbotContext.Provider>
  );
}

function PortfolioChatbotWidget({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const panelId = useId();
  const inputId = useId();
  const titleId = useId();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [liveStatus, setLiveStatus] = useState("");

  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const msgCounterRef = useRef(0);
  const announceToggleRef = useRef(false);

  const nextId = () => {
    msgCounterRef.current += 1;
    return `msg-${msgCounterRef.current}`;
  };

  useEffect(() => {
    if (!open) return;
    const rafId = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => cancelAnimationFrame(rafId);
  }, [open]);

  useEffect(() => {
    const el = transcriptRef.current;
    if (!el || !open) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, open, errorText]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const closePanel = useCallback(() => {
    onOpenChange(false);
    requestAnimationFrame(() => {
      launcherRef.current?.focus();
    });
  }, [onOpenChange]);

  const handlePanelKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closePanel();
    }
  };

  const announce = (text: string) => {
    announceToggleRef.current = !announceToggleRef.current;
    setLiveStatus(announceToggleRef.current ? text : `${text}\u00A0`);
  };

  const stopStreaming = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsStreaming(false);
  };

  const resetConversation = () => {
    stopStreaming();
    setMessages([]);
    setErrorText(null);
    announce("Conversation cleared");
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isStreaming) return;

    const userMsg: ChatMessage = {
      id: nextId(),
      role: "user",
      content: trimmed,
    };
    const assistantMsgId = nextId();

    const conversationHistory = [...messages, userMsg].slice(-14).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: assistantMsgId, role: "assistant", content: "" },
    ]);
    setInputValue("");
    setErrorText(null);
    setIsStreaming(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: conversationHistory }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        let message = "Unable to generate a response right now.";
        try {
          const errJson = (await res.json()) as { error?: string };
          if (errJson.error) message = errJson.error;
        } catch {
          // Keep default error message
        }
        setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId));
        setErrorText(message);
        announce(`Assistant error: ${message}`);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        if (chunk) {
          accumulated += chunk;
          const snapshot = accumulated;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsgId ? { ...m, content: snapshot } : m
            )
          );
        }
      }

      const remainder = decoder.decode();
      if (remainder) {
        accumulated += remainder;
        const snapshot = accumulated;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId ? { ...m, content: snapshot } : m
          )
        );
      }

      if (!accumulated.trim()) {
        setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId));
        setErrorText("The model returned an empty response. Please try again.");
        announce("Assistant returned an empty response");
      } else {
        announce("Assistant reply ready");
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        setMessages((prev) =>
          prev.filter((m) => !(m.id === assistantMsgId && m.content.length === 0))
        );
        announce("Response stopped");
      } else {
        setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId));
        setErrorText("Connection issue reaching assistant. Please retry.");
        announce("Connection issue reaching assistant");
      }
    } finally {
      abortControllerRef.current = null;
      setIsStreaming(false);
    }
  };

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  const handleTextareaKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(inputValue);
    }
  };

  return (
    <>
      {open && (
        <aside
          id={panelId}
          aria-labelledby={titleId}
          onKeyDown={handlePanelKeyDown}
          className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] left-4 right-[max(1rem,env(safe-area-inset-right))] sm:left-auto sm:right-[max(1.25rem,env(safe-area-inset-right))] z-40 sm:w-[400px] h-[min(540px,calc(100dvh-6.25rem-env(safe-area-inset-bottom,0px)))] bg-white border border-zinc-200 rounded-xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-zinc-200 bg-[#fafaf9] flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full bg-emerald-600 shrink-0"
                  aria-hidden="true"
                />
                <h2
                  id={titleId}
                  className="font-mono text-xs font-medium text-zinc-950 uppercase tracking-wider truncate"
                >
                  JM // Portfolio Assistant
                </h2>
              </div>
              <p className="font-mono text-2xs text-zinc-500 mt-0.5 truncate">
                Grounded in projects, stack &amp; writing
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={resetConversation}
                  aria-label="Clear conversation"
                  title="Clear conversation"
                  className="min-w-10 min-h-10 inline-flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-950 hover:bg-zinc-200/70 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={closePanel}
                aria-label="Close assistant panel"
                className="min-w-10 min-h-10 inline-flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-950 hover:bg-zinc-200/70 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Scrollable transcript */}
          <div
            ref={transcriptRef}
            className="flex-1 overflow-y-auto p-4 space-y-4 overscroll-contain bg-white"
          >
            {messages.length === 0 ? (
              <div className="space-y-4">
                <p className="text-sm text-zinc-600 leading-relaxed">
                  Ask about Jit&apos;s distributed backends, shipped applications,
                  technical articles, or availability.
                </p>

                <div className="space-y-2">
                  <p className="font-mono text-2xs uppercase tracking-wider text-zinc-400">
                    Suggested queries
                  </p>
                  <div className="flex flex-col gap-2">
                    {SUGGESTED_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendMessage(prompt)}
                        className="text-left text-xs text-zinc-800 bg-zinc-50 border border-zinc-200 hover:border-zinc-400 hover:bg-zinc-100/70 rounded-lg px-3 py-2.5 transition-colors cursor-pointer"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg) =>
                msg.role === "user" ? (
                  <div
                    key={msg.id}
                    className="ml-8 bg-zinc-950 text-white rounded-lg px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words"
                  >
                    {msg.content}
                  </div>
                ) : (
                  <div
                    key={msg.id}
                    className="mr-4 bg-zinc-50 border border-zinc-200 rounded-lg px-3.5 py-3 text-sm text-zinc-800 space-y-2 break-words"
                  >
                    <p className="font-mono text-2xs uppercase tracking-wider text-blue-700">
                      Assistant
                    </p>
                    {msg.content ? (
                      <div className="space-y-2">
                        {renderAssistantContent(msg.content)}
                      </div>
                    ) : (
                      <p className="font-mono text-xs text-zinc-500">
                        Generating response...
                      </p>
                    )}
                  </div>
                )
              )
            )}

            {errorText && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900"
              >
                {errorText}
              </div>
            )}
          </div>

          {/* Composer footer */}
          <form
            onSubmit={handleFormSubmit}
            className="p-3 border-t border-zinc-200 bg-[#fafaf9] shrink-0 space-y-1.5"
          >
            <div className="flex items-end gap-2">
              <label htmlFor={inputId} className="visually-hidden">
                Ask a question about Jit Maiti&apos;s portfolio
              </label>
              <textarea
                ref={inputRef}
                id={inputId}
                rows={1}
                maxLength={1200}
                enterKeyHint="send"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleTextareaKeyDown}
                placeholder="Ask about projects, stack, or contact..."
                className="flex-1 min-h-10 max-h-28 px-3 py-2 rounded-lg bg-white border border-zinc-200 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-blue-700 focus:outline-none resize-none"
              />
              {isStreaming ? (
                <button
                  type="button"
                  onClick={stopStreaming}
                  aria-label="Stop response"
                  className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg bg-zinc-950 hover:bg-zinc-800 text-white transition-colors shrink-0 cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!inputValue.trim()}
                  aria-label="Send message"
                  className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg bg-zinc-950 hover:bg-zinc-800 disabled:opacity-45 text-white transition-colors shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <p className="font-mono text-2xs text-zinc-400 px-0.5">
              Enter to send · Esc to close
            </p>
          </form>
        </aside>
      )}

      {/* Floating launcher */}
      <button
        ref={launcherRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => onOpenChange(!open)}
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] sm:bottom-[max(1.25rem,env(safe-area-inset-bottom))] sm:right-[max(1.25rem,env(safe-area-inset-right))] z-40 min-h-11 px-4 rounded-xl bg-zinc-950 hover:bg-zinc-800 active:scale-[0.98] text-white border border-zinc-800 shadow-lg inline-flex items-center gap-2.5 text-sm font-medium transition-[background-color,transform] cursor-pointer"
      >
        <span
          className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"
          aria-hidden="true"
        />
        <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{open ? "Close assistant" : "Ask assistant"}</span>
      </button>

      {/* Centralized status announcer (kept quiet while streaming chunks) */}
      <span role="status" aria-live="polite" className="visually-hidden">
        {liveStatus}
      </span>
    </>
  );
}
