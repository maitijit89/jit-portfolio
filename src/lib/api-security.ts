import { NextResponse } from "next/server";

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  maxEntries?: number;
}

export function createRateLimiter({
  windowMs,
  maxRequests,
  maxEntries = 1000,
}: RateLimiterOptions) {
  const store = new Map<string, RateLimitBucket>();

  return function check(key: string): {
    allowed: boolean;
    retryAfterSec: number;
  } {
    const now = Date.now();

    if (store.size >= maxEntries) {
      for (const [entryKey, bucket] of store.entries()) {
        if (bucket.resetAt <= now) {
          store.delete(entryKey);
        }
      }
      if (store.size >= maxEntries) {
        const oldestKey = store.keys().next().value;
        if (oldestKey) store.delete(oldestKey);
      }
    }

    const existing = store.get(key);
    if (!existing || existing.resetAt <= now) {
      store.set(key, {
        count: 1,
        resetAt: now + windowMs,
      });
      return { allowed: true, retryAfterSec: 0 };
    }

    if (existing.count >= maxRequests) {
      const retryAfterSec = Math.max(
        1,
        Math.ceil((existing.resetAt - now) / 1000)
      );
      return { allowed: false, retryAfterSec };
    }

    existing.count += 1;
    return { allowed: true, retryAfterSec: 0 };
  };
}

export function getClientIp(request: Request): string {
  const vercelForwardedFor = request.headers.get("x-vercel-forwarded-for");
  if (vercelForwardedFor) {
    const first = vercelForwardedFor.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);

  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }

  return "unknown";
}

export function isOriginAllowed(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = (
      request.headers.get("x-forwarded-host") ||
      request.headers.get("host") ||
      ""
    ).toLowerCase();

    const allowedHosts = new Set([
      "jitmaiti.com",
      "www.jitmaiti.com",
      ...(requestHost ? [requestHost] : []),
    ]);

    return allowedHosts.has(originHost);
  } catch {
    return false;
  }
}

export function hasJsonContentType(request: Request): boolean {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  return (
    contentType === "application/json" ||
    contentType.startsWith("application/json;")
  );
}

export async function readBoundedJsonBody(
  request: Request,
  maxBytes: number
): Promise<
  | { ok: true; data: unknown }
  | { ok: false; status: 400 | 413; message: string }
> {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const contentLength = Number.parseInt(contentLengthHeader, 10);
    if (Number.isFinite(contentLength) && contentLength > maxBytes) {
      return { ok: false, status: 413, message: "Request payload too large" };
    }
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return {
      ok: false,
      status: 400,
      message: "Unable to read request body",
    };
  }

  if (Buffer.byteLength(rawBody, "utf8") > maxBytes) {
    return { ok: false, status: 413, message: "Request payload too large" };
  }

  try {
    return { ok: true, data: JSON.parse(rawBody) };
  } catch {
    return { ok: false, status: 400, message: "Invalid JSON payload" };
  }
}

export function jsonError(
  status: number,
  message: string,
  extraHeaders?: HeadersInit
) {
  return NextResponse.json(
    { success: false, error: message, message },
    { status, headers: extraHeaders }
  );
}
