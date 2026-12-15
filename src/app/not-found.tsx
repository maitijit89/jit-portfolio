import Link from "next/link";
import { Home, BookOpen } from "lucide-react";

const NOT_FOUND_ASCII = ` _  _    ___  _  _
| || |  / _ \\| || |
| || |_| | | | || |_
|__   _| | | |__   _|
   | | | |_| |  | |
   |_|  \\___/   |_|  // STATUS 404`;

export default function NotFound() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="min-h-screen w-full flex items-center justify-center blueprint-grid px-4 py-12"
    >
      <div className="w-full max-w-lg bg-white border border-zinc-200 rounded-xl p-6 sm:p-10 space-y-6">
        <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-4 overflow-x-auto">
          <pre
            aria-hidden="true"
            className="ascii-pre text-[11px] sm:text-xs text-zinc-800 leading-tight"
          >
            {NOT_FOUND_ASCII}
          </pre>
        </div>

        <div className="space-y-2">
          <p className="font-mono text-2xs uppercase tracking-wider text-blue-700">
            Error 404 · Route Not Found
          </p>
          <h1 className="font-display text-3xl font-semibold text-zinc-950 tracking-tight">
            Page not found.
          </h1>
          <p className="text-sm text-zinc-600 leading-relaxed">
            The requested route does not exist or may have been relocated.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-medium transition-colors"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Back to portfolio</span>
          </Link>
          <Link
            href="/articles"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white border border-zinc-200 hover:border-zinc-400 text-zinc-900 text-sm font-medium transition-colors"
          >
            <BookOpen className="w-4 h-4 text-zinc-500" aria-hidden="true" />
            <span>Engineering articles</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
