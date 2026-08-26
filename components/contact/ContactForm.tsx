"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/lib/site-config";

const fieldClasses =
  "w-full border border-divider bg-transparent px-3 py-2 text-sm text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent disabled:opacity-60";

const labelClasses =
  "mb-1.5 block text-xs font-semibold tracking-wide text-foreground/70 uppercase";

type Status = "idle" | "sending" | "success" | "error";

export function ContactForm() {
  const [subject, setSubject] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState(""); // honeypot — real visitors never see/fill this
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const isSending = status === "sending";

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSending) return;

    setStatus("sending");
    setErrorMessage("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, email, message, company }),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setStatus("error");
        setErrorMessage(
          data.error ?? "Failed to send. Please try again later.",
        );
        return;
      }

      setStatus("success");
      setSubject("");
      setEmail("");
      setMessage("");
    } catch {
      setStatus("error");
      setErrorMessage("Failed to send. Please try again later.");
    }
  }

  return (
    <div className="blueprint p-6">
      <i className="corner tl" />
      <i className="corner tr" />
      <i className="corner bl" />
      <i className="corner br" />
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="subject" className={labelClasses}>
            Subject
          </label>
          <input
            id="subject"
            name="subject"
            type="text"
            required
            disabled={isSending}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className={fieldClasses}
          />
        </div>
        <div>
          <label htmlFor="email" className={labelClasses}>
            Your email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            disabled={isSending}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={fieldClasses}
          />
        </div>
        <div>
          <label htmlFor="message" className={labelClasses}>
            Message
          </label>
          <textarea
            id="message"
            name="message"
            rows={6}
            required
            disabled={isSending}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className={fieldClasses}
          />
        </div>

        {/* Honeypot: hidden from real visitors (sr-only + unfocusable), so
          only bots that auto-fill every field end up populating it. */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="company">Company</label>
          <input
            id="company"
            name="company"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>

        <Button type="submit" disabled={isSending}>
          {isSending ? "Sending…" : "Send"}
        </Button>

        {status === "success" && (
          <p
            role="status"
            className="sheet-in text-sm text-emerald-600 dark:text-emerald-400"
          >
            Message sent — thanks for reaching out!
          </p>
        )}
        {status === "error" && (
          <p
            role="status"
            className="sheet-in text-sm text-red-600 dark:text-red-400"
          >
            {errorMessage} You can also email me directly at{" "}
            <a
              href={`mailto:${siteConfig.email}`}
              className="font-medium underline underline-offset-2"
            >
              {siteConfig.email}
            </a>
            .
          </p>
        )}
      </form>
    </div>
  );
}
