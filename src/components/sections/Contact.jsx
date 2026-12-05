"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Copy, Loader2, Mail, Send } from "lucide-react";
import { profile, socials } from "@/data/portfolio";
import { LIMITS, validateContact } from "@/lib/contact";
import Reveal from "@/components/ui/Reveal";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";

/**
 * CONTACT
 * The form is a small state machine:  idle → sending → sent | error
 *
 * 1. Validate in the browser with the SAME function the server uses
 *    (lib/contact.js), so the user gets instant, consistent feedback.
 * 2. POST JSON to /api/contact (app/api/contact/route.js).
 * 3. If the server has no email provider configured (503) or the request
 *    fails, fall back to opening the visitor's mail app with the message
 *    pre-filled. The message is never lost.
 *
 * A hidden "company" field is a honeypot: humans never see it, simple
 * spam bots fill every field, and the server silently drops those.
 */
const icons = { GitHub: GithubIcon, LinkedIn: LinkedinIcon, Email: Mail };

export default function Contact() {
  const [values, setValues] = useState({ name: "", email: "", message: "", company: "" });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [copied, setCopied] = useState(false);

  function update(field) {
    return (e) => {
      setValues((v) => ({ ...v, [field]: e.target.value }));
      if (errors[field]) setErrors((err) => ({ ...err, [field]: undefined }));
    };
  }

  function mailtoFallback(data) {
    const subject = encodeURIComponent(`Portfolio enquiry from ${data.name}`);
    const body = encodeURIComponent(`${data.message}\n\n— ${data.name} (${data.email})`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  }

  async function onSubmit(e) {
    e.preventDefault();
    const { data, errors: found } = validateContact(values);
    if (Object.keys(found).length) {
      setErrors(found);
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, company: values.company }),
      });
      if (res.ok) {
        setStatus("sent");
        setValues({ name: "", email: "", message: "", company: "" });
        return;
      }
      const body = await res.json().catch(() => ({}));
      if (res.status === 400 && body.errors) {
        setErrors(body.errors);
        setStatus("idle");
        return;
      }
      // 503 (no email provider set up), 429 (rate limit) or a server error
      setStatus("error");
      mailtoFallback(data);
    } catch {
      setStatus("error");
      mailtoFallback(data);
    }
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  }

  const field =
    "w-full rounded-2xl border bg-bg/60 px-4 py-3 text-base outline-none transition-colors placeholder:text-faint focus:border-accent";

  return (
    <section id="contact" className="relative mx-auto overflow-x-clip max-w-6xl px-6 py-28 md:py-36">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/3 size-[600px] -translate-x-1/2 rounded-full bg-accent/10 blur-[140px]" />

      <div className="relative grid gap-14 lg:grid-cols-2">
        <div>
          <Reveal>
            <p className="mb-4 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-faint">
              <span className="text-accent">07</span>
              <span className="h-px w-8 bg-line" aria-hidden="true" />
              Contact
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="text-5xl font-semibold tracking-tight text-balance sm:text-6xl md:text-7xl">
              Let&apos;s build <span className="font-serif font-normal italic text-gradient">something real.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-6 max-w-md text-lg text-muted">
              I&apos;m open to full-stack, AI and applied-AI engineering roles, remote or in Islamabad. The fastest way to reach me is
              email.
            </p>
          </Reveal>

          <Reveal delay={0.22}>
            <button
              type="button"
              onClick={copyEmail}
              className="group mt-8 flex items-center gap-3 rounded-2xl border border-line bg-elevated/60 px-5 py-4 text-left transition-colors hover:border-accent/50"
            >
              <span className="text-lg sm:text-xl">{profile.email}</span>
              <span className="grid size-8 place-items-center rounded-full border border-line text-muted group-hover:text-accent">
                {copied ? <Check className="size-4 text-accent" /> : <Copy className="size-4" />}
              </span>
              <span className="sr-only" role="status">
                {copied ? "Email copied" : ""}
              </span>
            </button>
          </Reveal>

          <Reveal delay={0.28}>
            <ul className="mt-6 flex flex-wrap gap-2">
              {socials.map((s) => {
                const Icon = icons[s.label];
                return (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target={s.href.startsWith("http") ? "_blank" : undefined}
                      rel="noreferrer"
                      className="group inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-muted transition-colors hover:border-accent/50 hover:text-ink"
                    >
                      <Icon className="size-4" /> {s.label}
                      <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>

        <Reveal delay={0.12}>
          <form onSubmit={onSubmit} noValidate className="relative space-y-4 rounded-3xl border border-line bg-elevated/60 p-6 backdrop-blur sm:p-8">
            <AnimatePresence mode="wait">
              {status === "sent" ? (
                <motion.div
                  key="sent"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex min-h-[380px] flex-col items-center justify-center text-center"
                  role="status"
                >
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.1 }}
                    className="grid size-16 place-items-center rounded-full bg-accent text-accent-ink"
                  >
                    <Check className="size-7" />
                  </motion.span>
                  <p className="mt-6 text-2xl font-semibold">Message sent.</p>
                  <p className="mt-2 text-muted">Thanks, I&apos;ll get back to you soon.</p>
                  <button type="button" onClick={() => setStatus("idle")} className="mt-6 text-sm text-accent underline underline-offset-4">
                    Send another
                  </button>
                </motion.div>
              ) : (
                <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                  <Field label="Name" error={errors.name} id="name">
                    <input id="name" name="name" autoComplete="name" value={values.name} onChange={update("name")} maxLength={LIMITS.name} placeholder="Your name"
                      aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined}
                      className={`${field} ${errors.name ? "border-red-500/60" : "border-line"}`} />
                  </Field>
                  <Field label="Email" error={errors.email} id="email">
                    <input id="email" name="email" type="email" autoComplete="email" value={values.email} onChange={update("email")} maxLength={LIMITS.email} placeholder="you@company.com"
                      aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined}
                      className={`${field} ${errors.email ? "border-red-500/60" : "border-line"}`} />
                  </Field>
                  <Field label="Message" error={errors.message} id="message">
                    <textarea id="message" name="message" rows={5} value={values.message} onChange={update("message")} maxLength={LIMITS.message} placeholder="Tell me about the role or project…"
                      aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-error" : undefined}
                      className={`${field} resize-none ${errors.message ? "border-red-500/60" : "border-line"}`} />
                  </Field>

                  {/* Honeypot: hidden from people and screen readers, tempting to bots */}
                  <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                    <label htmlFor="company">Company</label>
                    <input id="company" name="company" tabIndex={-1} autoComplete="off" value={values.company} onChange={update("company")} />
                  </div>

                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-accent px-6 py-3.5 font-medium text-accent-ink transition hover:brightness-110 disabled:opacity-60"
                  >
                    {status === "sending" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                    {status === "sending" ? "Sending…" : "Send message"}
                  </button>
                  {status === "error" && (
                    <p role="alert" className="text-center text-sm text-muted">
                      Couldn&apos;t send from here, so I&apos;ve opened your email app with the message filled in.
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </Reveal>
      </div>
    </section>
  );
}

function Field({ label, error, id, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.18em] text-faint">
        {label}
      </label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p id={`${id}-error`} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-1.5 text-sm text-red-500">
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
