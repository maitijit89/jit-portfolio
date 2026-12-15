"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2, AlertCircle, Send } from "lucide-react";
import { CopyButton } from "./CopyButton";

const TOPICS = [
  "Full-Stack Engineering",
  "Distributed Backend",
  "AI Agents & Automation",
  "Mobile / Flutter",
  "Advisory & Audit",
] as const;

type Topic = (typeof TOPICS)[number];

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

const DIRECT_CHANNELS = [
  {
    label: "GitHub",
    handle: "@maitijit89",
    href: "https://github.com/maitijit89",
  },
  {
    label: "LinkedIn",
    handle: "Debjit (Jit) Maiti",
    href: "https://www.linkedin.com/in/debjit-maiti-307269347?utm_source=share_via&utm_content=profile&utm_medium=member_android",
  },
  {
    label: "WhatsApp",
    handle: "+91 94756 03215",
    href: "https://wa.me/919475603215",
  },
  {
    label: "Instagram",
    handle: "@jit.kumar.207",
    href: "https://www.instagram.com/jit.kumar.207?igsh=Y2w3djNjODloZTN1",
  },
] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateField(field: keyof FormErrors, value: string): string | undefined {
  const trimmed = value.trim();
  if (field === "name") {
    if (!trimmed) return "Please enter your name.";
    if (trimmed.length < 2) return "Name should be at least 2 characters.";
  }
  if (field === "email") {
    if (!trimmed) return "Please enter your email address.";
    if (!EMAIL_PATTERN.test(trimmed)) return "Please enter a valid email address.";
  }
  if (field === "message") {
    if (!trimmed) return "Please include a brief summary of your project or inquiry.";
    if (trimmed.length < 10) return "Please provide at least 10 characters of context.";
  }
  return undefined;
}

export function Contact() {
  const [selectedTopic, setSelectedTopic] = useState<Topic>("Full-Stack Engineering");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<keyof FormErrors, boolean>>({
    name: false,
    email: false,
    message: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<{
    type: "idle" | "success" | "error";
    text: string;
  }>({ type: "idle", text: "" });

  function handleBlur(field: keyof FormErrors, value: string) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({
      ...prev,
      [field]: validateField(field, value),
    }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const nextErrors: FormErrors = {
      name: validateField("name", name),
      email: validateField("email", email),
      message: validateField("message", message),
    };

    setTouched({ name: true, email: true, message: true });
    setErrors(nextErrors);

    if (nextErrors.name || nextErrors.email || nextErrors.message) {
      setSubmitState({
        type: "error",
        text: "Please check the highlighted fields before sending.",
      });
      return;
    }

    setIsSubmitting(true);
    setSubmitState({ type: "idle", text: "" });

    try {
      const payloadMessage = `[Topic: ${selectedTopic}]\n\n${message.trim()}`;
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: payloadMessage,
        }),
      });

      const data = (await res.json()) as { success?: boolean; message?: string };

      if (!res.ok || !data.success) {
        setSubmitState({
          type: "error",
          text:
            data.message ||
            "Unable to deliver message right now. Please email maitidebjit2@gmail.com directly.",
        });
        return;
      }

      setName("");
      setEmail("");
      setMessage("");
      setErrors({});
      setTouched({ name: false, email: false, message: false });
      setSubmitState({
        type: "success",
        text: "Message sent cleanly. I will reply within 24 hours.",
      });
    } catch {
      setSubmitState({
        type: "error",
        text: "Network error while sending message. You can reach me directly via email.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="py-16 sm:py-24 lg:py-28 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left direct channels column */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-500">
                05 / Contact
              </p>
              <h2
                id="contact-heading"
                className="font-display section-title font-semibold tracking-tight text-zinc-950"
              >
                Start a technical conversation.
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-[42ch]">
                Open for full-stack system architecture, backend engagements, and
                select product roles. Based in Kolkata (IST) and working asynchronously
                worldwide.
              </p>
            </div>

            {/* Direct email highlight */}
            <div className="bg-white border border-zinc-200 rounded-xl p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-2xs uppercase tracking-wider text-zinc-500">
                  Direct Email
                </p>
                <a
                  href="mailto:maitidebjit2@gmail.com"
                  className="block mt-0.5 text-sm font-medium text-zinc-950 hover:text-blue-700 truncate transition-colors"
                >
                  maitidebjit2@gmail.com
                </a>
              </div>
              <CopyButton
                text="maitidebjit2@gmail.com"
                label="Copy"
                ariaLabel="Copy email address maitidebjit2@gmail.com"
              />
            </div>

            {/* Hairline external channels */}
            <div className="border-y border-zinc-200 divide-y divide-zinc-200">
              {DIRECT_CHANNELS.map((channel) => (
                <a
                  key={channel.label}
                  href={channel.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group py-3.5 flex items-center justify-between gap-4 text-sm hover:text-blue-700 transition-colors"
                >
                  <span className="font-mono text-xs uppercase tracking-wider text-zinc-500 group-hover:text-blue-700 transition-colors">
                    {channel.label}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-zinc-900 group-hover:text-blue-700 transition-colors">
                    <span>{channel.handle}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-blue-700 transition-colors" aria-hidden="true" />
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Right structured message form */}
          <div className="lg:col-span-7">
            <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-8">
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {/* Topic scope selector */}
                <fieldset className="space-y-2.5">
                  <legend className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                    Scope
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {TOPICS.map((topic) => {
                      const active = selectedTopic === topic;
                      return (
                        <button
                          key={topic}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSelectedTopic(topic)}
                          className={`min-h-10 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                            active
                              ? "bg-zinc-950 text-white border-zinc-950"
                              : "bg-zinc-50 text-zinc-700 border-zinc-200 hover:border-zinc-400"
                          }`}
                        >
                          {topic}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Name */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="contact-name"
                      className="text-sm font-medium text-zinc-900"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="Ada Lovelace"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (touched.name) {
                          setErrors((prev) => ({
                            ...prev,
                            name: validateField("name", e.target.value),
                          }));
                        }
                      }}
                      onBlur={(e) => handleBlur("name", e.target.value)}
                      aria-invalid={Boolean(touched.name && errors.name)}
                      aria-describedby={
                        touched.name && errors.name ? "contact-name-error" : undefined
                      }
                      className="w-full min-h-11 px-3.5 py-2.5 rounded-lg bg-zinc-50 border border-zinc-200 text-sm text-zinc-950 placeholder:text-zinc-400 focus:bg-white focus:border-blue-700 focus:outline-none transition-colors"
                    />
                    {touched.name && errors.name && (
                      <p id="contact-name-error" className="text-xs text-red-700">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="contact-email"
                      className="text-sm font-medium text-zinc-900"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@company.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (touched.email) {
                          setErrors((prev) => ({
                            ...prev,
                            email: validateField("email", e.target.value),
                          }));
                        }
                      }}
                      onBlur={(e) => handleBlur("email", e.target.value)}
                      aria-invalid={Boolean(touched.email && errors.email)}
                      aria-describedby={
                        touched.email && errors.email ? "contact-email-error" : undefined
                      }
                      className="w-full min-h-11 px-3.5 py-2.5 rounded-lg bg-zinc-50 border border-zinc-200 text-sm text-zinc-950 placeholder:text-zinc-400 focus:bg-white focus:border-blue-700 focus:outline-none transition-colors"
                    />
                    {touched.email && errors.email && (
                      <p id="contact-email-error" className="text-xs text-red-700">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                {/* Message */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="contact-message"
                    className="text-sm font-medium text-zinc-900"
                  >
                    Project or inquiry details
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    rows={5}
                    placeholder="Share your architecture goals, timeline, or role details..."
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (touched.message) {
                        setErrors((prev) => ({
                          ...prev,
                          message: validateField("message", e.target.value),
                        }));
                      }
                    }}
                    onBlur={(e) => handleBlur("message", e.target.value)}
                    aria-invalid={Boolean(touched.message && errors.message)}
                    aria-describedby={
                      touched.message && errors.message
                        ? "contact-message-error"
                        : undefined
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-50 border border-zinc-200 text-sm text-zinc-950 placeholder:text-zinc-400 focus:bg-white focus:border-blue-700 focus:outline-none resize-y transition-colors"
                  />
                  {touched.message && errors.message && (
                    <p id="contact-message-error" className="text-xs text-red-700">
                      {errors.message}
                    </p>
                  )}
                </div>

                {/* Status live region */}
                <div role="status" aria-live="polite">
                  {submitState.type === "success" && (
                    <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{submitState.text}</span>
                    </div>
                  )}
                  {submitState.type === "error" && (
                    <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-900">
                      <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{submitState.text}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                  <p className="font-mono text-2xs text-zinc-500">
                    Delivered directly to maitidebjit2@gmail.com
                  </p>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-11 px-5 py-2.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 disabled:opacity-60 text-white text-sm font-medium transition-colors cursor-pointer"
                  >
                    <span>{isSubmitting ? "Sending..." : "Send message"}</span>
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
