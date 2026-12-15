"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, AlertCircle } from "lucide-react";

interface CopyButtonProps {
  text: string;
  label?: string;
  ariaLabel?: string;
  className?: string;
}

export function CopyButton({
  text,
  label,
  ariaLabel,
  className = "",
}: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const [liveText, setLiveText] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastAnnouncementRef = useRef("");

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const announce = (msg: string) => {
    const nextMsg =
      msg === lastAnnouncementRef.current ? `${msg}\u00A0` : msg;
    lastAnnouncementRef.current = nextMsg;
    setLiveText("");
    requestAnimationFrame(() => setLiveText(nextMsg));
  };

  const handleCopy = async () => {
    if (!text) return;
    if (timerRef.current) clearTimeout(timerRef.current);

    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
      announce("Copied");
    } catch {
      setStatus("failed");
      announce("Copy failed");
    }

    timerRef.current = setTimeout(() => {
      setStatus("idle");
      setLiveText("");
    }, 2000);
  };

  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        onClick={handleCopy}
        aria-label={label ? undefined : ariaLabel || "Copy to clipboard"}
        className={`inline-flex items-center justify-center gap-1.5 min-w-7 min-h-7 px-2.5 py-1 rounded-md text-xs font-mono font-medium bg-white hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 border border-zinc-200 hover:border-zinc-300 transition-colors active:scale-97 cursor-pointer ${className}`}
      >
        {status === "copied" ? (
          <>
            <Check
              className="w-3.5 h-3.5 text-emerald-600 shrink-0"
              aria-hidden="true"
            />
            <span className="text-emerald-700">Copied</span>
          </>
        ) : status === "failed" ? (
          <>
            <AlertCircle
              className="w-3.5 h-3.5 text-red-600 shrink-0"
              aria-hidden="true"
            />
            <span className="text-red-700">Failed</span>
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5 text-zinc-500 shrink-0" aria-hidden="true" />
            {label ? <span>{label}</span> : null}
          </>
        )}
      </button>
      <span role="status" className="visually-hidden">
        {liveText}
      </span>
    </span>
  );
}
