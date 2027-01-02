"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail, Send, X } from "lucide-react";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";
import FadeIn from "./FadeIn";
import EditorialHeading from "./EditorialHeading";

const EMAIL = "saranjthilak@gmail.com";

const ContactSection = () => {
  const [copied, setCopied] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      toast.success("Email copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy email");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || !email.includes("@") || message.trim().length < 10) {
      toast.error("Please fill out all fields (message min 10 characters).");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), message: message.trim() }),
      });
      if (!res.ok) throw new Error("Failed to send");
      toast.success("Message sent — I'll reply shortly.");
      setName("");
      setEmail("");
      setMessage("");
      setShowForm(false);
    } catch {
      toast.error("Could not send message. Please email me directly.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative py-32 sm:py-44 overflow-hidden"
    >
      <div className="shell relative z-10 text-center flex flex-col items-center">
        <FadeIn delay={0} y={16}>
          <div className="inline-flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[#7cffb2] pulse-dot" />
            <span className="eyebrow">10 / Contact</span>
          </div>
        </FadeIn>

        <EditorialHeading
          id="contact-heading"
          lead="Let's build something"
          accent="real."
          className="text-[clamp(3rem,8vw,7.5rem)] mt-8"
        />

        {/* Primary CTA Row */}
        <FadeIn delay={0.16} y={20}>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
            <a href={`mailto:${EMAIL}`} className="btn-primary">
              {EMAIL}
              <ArrowUpRight className="w-4 h-4" />
            </a>

            <button type="button" onClick={handleCopy} className="btn-ghost">
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#7cffb2]" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy email
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              aria-expanded={showForm}
              aria-controls={showForm ? "contact-message-form" : undefined}
              className="btn-ghost"
            >
              <Send className="w-4 h-4" />
              {showForm ? "Close form" : "Send a message"}
            </button>
          </div>
        </FadeIn>

        {/* Optional Inline Contact Form */}
        <AnimatePresence>
          {showForm && (
            <motion.form
              id="contact-message-form"
              aria-labelledby="contact-message-heading"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              onSubmit={handleSubmit}
              className="panel mt-10 w-full max-w-xl p-6 sm:p-8 text-left space-y-4"
            >
              <div className="flex items-center justify-between">
                <span id="contact-message-heading" className="eyebrow">Direct Message</span>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  aria-label="Close message form"
                  className="text-[#8f8c99] hover:text-[#f2efe9]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  aria-label="Your name"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-[#f2efe9] placeholder:text-[#8f8c99] focus:outline-none focus:border-[#8f7bff]"
                />
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  aria-label="Your email"
                  placeholder="Your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-[#f2efe9] placeholder:text-[#8f8c99] focus:outline-none focus:border-[#8f7bff]"
                />
              </div>
              <textarea
                name="message"
                aria-label="Your message"
                rows={4}
                placeholder="Tell me about your project or role..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-[#f2efe9] placeholder:text-[#8f8c99] focus:outline-none focus:border-[#8f7bff]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full justify-center disabled:opacity-60"
              >
                {submitting ? "Sending..." : "Send message"}
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Social Row */}
        <FadeIn delay={0.22} y={16}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <a
              href="https://github.com/saranjthilak"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost text-xs px-4 py-2.5"
            >
              <Github className="w-3.5 h-3.5" />
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/saranjayathilak"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost text-xs px-4 py-2.5"
            >
              <Linkedin className="w-3.5 h-3.5" />
              LinkedIn
            </a>
            <a
              href={`mailto:${EMAIL}`}
              className="btn-ghost text-xs px-4 py-2.5"
            >
              <Mail className="w-3.5 h-3.5" />
              Email
            </a>
          </div>
        </FadeIn>
      </div>
    </section>
  );
};

export default ContactSection;
