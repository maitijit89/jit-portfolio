import { z } from "zod";
import { metric } from "@vercel/functions";
import { buildPortfolioSystemPrompt } from "@/lib/portfolio-context";
import {
  createRateLimiter,
  getClientIp,
  hasJsonContentType,
  isOriginAllowed,
  jsonError,
  readBoundedJsonBody,
} from "@/lib/api-security";

const NVIDIA_CHAT_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const DEFAULT_NVIDIA_MODEL = "nvidia/nemotron-3.5-lightning-30b-a3b";

const MAX_BODY_BYTES = 24 * 1024;
const UPSTREAM_TIMEOUT_MS = 25_000;
const STREAM_TAIL_HOLD_CHARS = 96;

const checkChatRateLimit = createRateLimiter({
  windowMs: 5 * 60 * 1000,
  maxRequests: 15,
  maxEntries: 1000,
});

const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z
    .string()
    .trim()
    .min(1, "Message content cannot be empty")
    .max(1200, "Message exceeds 1200 character limit"),
});

const chatRequestSchema = z.object({
  messages: z
    .array(chatMessageSchema)
    .min(1, "At least one message is required")
    .max(14, "Conversation history limit reached; start a new thread"),
});

function sanitizeMessageContent(value: string): string {
  return value
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim();
}

const SECRET_OUTPUT_PATTERNS: readonly RegExp[] = [
  /\bnvapi-[A-Za-z0-9_-]{8,}/g,
  /\b(?:sk|pk)-[A-Za-z0-9_-]{12,}/g,
  /\b(?:ghp|gho|ghu|ghs)_[A-Za-z0-9]{12,}/g,
  /\bglpat-[A-Za-z0-9_-]{12,}/g,
  /\bxox[baprs]-[A-Za-z0-9-]{10,}/g,
  /\bAIza[0-9A-Za-z_-]{12,}/g,
  /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/g,
  /\b(?:NVIDIA_API_KEY|GMAIL_APP_PASSWORD|GMAIL_USER|VERCEL_OIDC_TOKEN)\s*[:=]\s*[^\s"'`]+/gi,
  /\b(?:IDENTITY & AVAILABILITY|BEHAVIOR RULES|SITE NAVIGATION HELP):/g,
];

function sanitizeStreamOutput(text: string): string {
  let cleaned = text;
  for (const pattern of SECRET_OUTPUT_PATTERNS) {
    cleaned = cleaned.replace(pattern, "[redacted]");
  }
  return cleaned;
}

interface UpstreamDeltaChunk {
  choices?: Array<{
    delta?: {
      content?: string | null;
    };
  }>;
}

export async function POST(request: Request) {
  const startedAt = performance.now();
  let outcome:
    | "success"
    | "validation_error"
    | "rate_limited"
    | "forbidden"
    | "upstream_error"
    | "error" = "error";

  try {
    if (!isOriginAllowed(request)) {
      outcome = "forbidden";
      metric("chat.completed", 1, { outcome });
      return jsonError(403, "Forbidden origin");
    }

    if (!hasJsonContentType(request)) {
      outcome = "validation_error";
      metric("chat.completed", 1, { outcome });
      return jsonError(415, "Content-Type must be application/json");
    }

    const clientIp = getClientIp(request);
    const rateCheck = checkChatRateLimit(clientIp);
    if (!rateCheck.allowed) {
      outcome = "rate_limited";
      metric("chat.completed", 1, { outcome });
      return jsonError(
        429,
        "Rate limit exceeded. Please wait a moment before asking again.",
        { "Retry-After": String(rateCheck.retryAfterSec) }
      );
    }

    const bodyResult = await readBoundedJsonBody(request, MAX_BODY_BYTES);
    if (!bodyResult.ok) {
      outcome = "validation_error";
      metric("chat.completed", 1, { outcome });
      return jsonError(bodyResult.status, bodyResult.message);
    }

    const parsed = chatRequestSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      outcome = "validation_error";
      metric("chat.completed", 1, { outcome });
      return jsonError(
        400,
        parsed.error.issues[0]?.message ?? "Invalid request payload"
      );
    }

    const sanitizedMessages = parsed.data.messages
      .map((msg) => ({
        role: msg.role,
        content: sanitizeMessageContent(msg.content),
      }))
      .filter((msg) => msg.content.length > 0);

    if (
      sanitizedMessages.length === 0 ||
      sanitizedMessages[0]?.role !== "user" ||
      sanitizedMessages[sanitizedMessages.length - 1]?.role !== "user"
    ) {
      outcome = "validation_error";
      metric("chat.completed", 1, { outcome });
      return jsonError(400, "Conversation must start and end with a user query");
    }

    // Prevent forged consecutive assistant history chains; collapse accidental consecutive user retries.
    const normalizedMessages: Array<{
      role: "user" | "assistant";
      content: string;
    }> = [];
    for (const msg of sanitizedMessages) {
      const prev = normalizedMessages[normalizedMessages.length - 1];
      if (msg.role === "assistant" && prev?.role === "assistant") {
        outcome = "validation_error";
        metric("chat.completed", 1, { outcome });
        return jsonError(400, "Invalid conversation turn order");
      }
      if (msg.role === "user" && prev?.role === "user") {
        prev.content = `${prev.content}\n\n${msg.content}`.slice(0, 1200);
      } else {
        normalizedMessages.push({ ...msg });
      }
    }

    const apiKey = (process.env.NVIDIA_API_KEY || "").trim();
    if (!apiKey) {
      console.error("Missing NVIDIA_API_KEY environment variable");
      metric("chat.completed", 1, { outcome: "error" });
      return jsonError(500, "Assistant service is not configured");
    }

    const model = (
      process.env.NVIDIA_CHAT_MODEL || DEFAULT_NVIDIA_MODEL
    ).trim();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

    const onClientAbort = () => controller.abort();
    request.signal.addEventListener("abort", onClientAbort, { once: true });

    let upstreamRes: Response;
    try {
      upstreamRes = await fetch(NVIDIA_CHAT_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: buildPortfolioSystemPrompt() },
            ...normalizedMessages,
          ],
          temperature: 0.4,
          top_p: 0.9,
          max_tokens: 700,
          stream: true,
          chat_template_kwargs: {
            enable_thinking: false,
          },
        }),
        signal: controller.signal,
      });
    } catch (fetchErr) {
      clearTimeout(timeoutId);
      request.signal.removeEventListener("abort", onClientAbort);
      const isAbort =
        fetchErr instanceof Error && fetchErr.name === "AbortError";
      outcome = "upstream_error";
      metric("chat.completed", 1, { outcome });
      return jsonError(
        isAbort ? 504 : 502,
        isAbort
          ? "Assistant request timed out. Please try again."
          : "Unable to reach assistant model service."
      );
    }

    if (!upstreamRes.ok || !upstreamRes.body) {
      clearTimeout(timeoutId);
      request.signal.removeEventListener("abort", onClientAbort);
      console.error("NVIDIA chat upstream HTTP status:", upstreamRes.status);
      outcome = upstreamRes.status === 429 ? "rate_limited" : "upstream_error";
      metric("chat.completed", 1, { outcome });
      return jsonError(
        upstreamRes.status === 429 ? 429 : 502,
        upstreamRes.status === 429
          ? "Model service is temporarily busy. Please wait a moment."
          : "Assistant model returned an unexpected error."
      );
    }

    const upstreamReader = upstreamRes.body.getReader();
    const decoder = new TextDecoder();
    const encoder = new TextEncoder();

    const stream = new ReadableStream<Uint8Array>({
      async start(streamController) {
        let sseBuffer = "";
        let pendingOutput = "";

        const pushToken = (token: string) => {
          pendingOutput = sanitizeStreamOutput(pendingOutput + token);
          if (pendingOutput.length > STREAM_TAIL_HOLD_CHARS) {
            const safeSlice = pendingOutput.slice(
              0,
              pendingOutput.length - STREAM_TAIL_HOLD_CHARS
            );
            pendingOutput = pendingOutput.slice(
              pendingOutput.length - STREAM_TAIL_HOLD_CHARS
            );
            streamController.enqueue(encoder.encode(safeSlice));
          }
        };

        try {
          while (true) {
            const { value, done } = await upstreamReader.read();
            if (done) break;

            sseBuffer += decoder.decode(value, { stream: true });
            const lines = sseBuffer.split(/\r?\n/);
            sseBuffer = lines.pop() ?? "";

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed || !trimmed.startsWith("data:")) continue;
              const dataStr = trimmed.slice(5).trim();
              if (dataStr === "[DONE]") continue;

              try {
                const parsedChunk = JSON.parse(dataStr) as UpstreamDeltaChunk;
                const token = parsedChunk.choices?.[0]?.delta?.content;
                if (typeof token === "string" && token.length > 0) {
                  pushToken(token);
                }
              } catch {
                // Skip partial/malformed SSE frames cleanly
              }
            }
          }

          if (sseBuffer.trim().startsWith("data:")) {
            const dataStr = sseBuffer.trim().slice(5).trim();
            if (dataStr && dataStr !== "[DONE]") {
              try {
                const parsedChunk = JSON.parse(dataStr) as UpstreamDeltaChunk;
                const token = parsedChunk.choices?.[0]?.delta?.content;
                if (typeof token === "string" && token.length > 0) {
                  pushToken(token);
                }
              } catch {
                // Ignore trailing partial SSE frame
              }
            }
          }

          const finalOutput = sanitizeStreamOutput(pendingOutput);
          if (finalOutput.length > 0) {
            streamController.enqueue(encoder.encode(finalOutput));
          }

          outcome = "success";
          streamController.close();
        } catch (streamErr) {
          outcome = "upstream_error";
          streamController.error(streamErr);
        } finally {
          clearTimeout(timeoutId);
          request.signal.removeEventListener("abort", onClientAbort);
          upstreamReader.releaseLock();
          metric("chat.completed", 1, { outcome });
          metric("chat.duration_ms", performance.now() - startedAt, { outcome });
        }
      },
      cancel() {
        clearTimeout(timeoutId);
        request.signal.removeEventListener("abort", onClientAbort);
        controller.abort();
      },
    });

    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store, no-transform",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error(
      "Chat handler failed:",
      error instanceof Error ? error.name : "UnknownError"
    );
    metric("chat.completed", 1, { outcome: "error" });
    metric("chat.duration_ms", performance.now() - startedAt, {
      outcome: "error",
    });
    return jsonError(500, "Unable to process chat request");
  }
}
