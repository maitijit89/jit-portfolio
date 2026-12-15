"use client";

import { useState, useRef, useEffect } from "react";
import { Share2, Check } from "lucide-react";

export function ShareButton({ title = "Engineering Note — Jit Maiti" }: { title?: string }) {
  const [copied, setCopied] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toggleRef = useRef(false);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // Fall back to clipboard copy on cancel/unsupported
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toggleRef.current = !toggleRef.current;
      setAnnouncement(
        toggleRef.current ? "Article link copied" : "Article link copied\u00A0"
      );
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setCopied(false);
        setAnnouncement("");
      }, 2000);
    } catch {
      setAnnouncement("Copy failed");
    }
  }

  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        onClick={handleShare}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 hover:border-zinc-400 bg-white text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer"
        aria-label={copied ? "Article link copied" : `Share article: ${title}`}
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
            <span>Link copied</span>
          </>
        ) : (
          <>
            <Share2 className="w-3.5 h-3.5 text-zinc-500" aria-hidden="true" />
            <span>Share</span>
          </>
        )}
      </button>
      <span role="status" aria-live="polite" className="visually-hidden">
        {announcement}
      </span>
    </span>
  );
}
