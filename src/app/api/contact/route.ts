import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { z } from "zod";
import { metric } from "@vercel/functions";
import {
  createRateLimiter,
  getClientIp,
  hasJsonContentType,
  isOriginAllowed,
  jsonError,
  readBoundedJsonBody,
} from "@/lib/api-security";

const MAX_BODY_BYTES = 16 * 1024;

const checkContactRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 5,
  maxEntries: 1000,
});

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().email("Valid email address is required").max(254),
  message: z.string().trim().min(1, "Message is required").max(1000),
});

function sanitizeSingleLine(value: string): string {
  return value.replace(/[\r\n\u0000-\u001f\u007f]+/g, " ").trim();
}

function sanitizeMessageText(value: string): string {
  return value
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim();
}

export async function POST(request: Request) {
  const startedAt = performance.now();
  let outcome:
    | "success"
    | "validation_error"
    | "rate_limited"
    | "forbidden"
    | "error" = "error";

  try {
    if (!isOriginAllowed(request)) {
      outcome = "forbidden";
      metric("contact.submitted", 1, { outcome });
      return jsonError(403, "Forbidden origin");
    }

    if (!hasJsonContentType(request)) {
      outcome = "validation_error";
      metric("contact.submitted", 1, { outcome });
      return jsonError(415, "Content-Type must be application/json");
    }

    const clientIp = getClientIp(request);
    const rateCheck = checkContactRateLimit(clientIp);
    if (!rateCheck.allowed) {
      outcome = "rate_limited";
      metric("contact.submitted", 1, { outcome });
      return jsonError(
        429,
        "Too many requests. Please wait before sending another message.",
        { "Retry-After": String(rateCheck.retryAfterSec) }
      );
    }

    const bodyResult = await readBoundedJsonBody(request, MAX_BODY_BYTES);
    if (!bodyResult.ok) {
      outcome = "validation_error";
      metric("contact.submitted", 1, { outcome });
      return jsonError(bodyResult.status, bodyResult.message);
    }

    const parsed = contactSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      outcome = "validation_error";
      metric("contact.submitted", 1, { outcome });
      return jsonError(
        400,
        parsed.error.issues[0]?.message ?? "Missing or invalid fields"
      );
    }

    const safeName = sanitizeSingleLine(parsed.data.name);
    const safeEmail = sanitizeSingleLine(parsed.data.email);
    const safeMessage = sanitizeMessageText(parsed.data.message);

    if (!safeName || !safeEmail || !safeMessage) {
      outcome = "validation_error";
      metric("contact.submitted", 1, { outcome });
      return jsonError(400, "Missing or invalid fields");
    }

    const gmailUser = process.env.GMAIL_USER || "maitidebjit2@gmail.com";
    const gmailPass = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");

    if (!gmailPass) {
      console.error("Missing GMAIL_APP_PASSWORD environment variable");
      metric("contact.submitted", 1, { outcome });
      return jsonError(500, "Email service is not configured");
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
      disableFileAccess: true,
      disableUrlAccess: true,
    });

    await transporter.sendMail({
      from: gmailUser,
      replyTo: safeEmail,
      to: "maitidebjit2@gmail.com",
      subject: `New Portfolio Message from ${safeName}`,
      text: `Name: ${safeName}\nEmail: ${safeEmail}\n\nMessage:\n${safeMessage}`,
      disableFileAccess: true,
      disableUrlAccess: true,
    });

    outcome = "success";
    metric("contact.submitted", 1, { outcome });
    return NextResponse.json(
      { success: true, message: "Email sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Contact delivery failed:",
      error instanceof Error ? error.name : "UnknownError"
    );
    metric("contact.submitted", 1, { outcome: "error" });
    return jsonError(500, "Failed to send email");
  } finally {
    metric("contact.duration_ms", performance.now() - startedAt, { outcome });
  }
}
