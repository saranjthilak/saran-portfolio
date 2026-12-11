"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Download, ArrowDown, ArrowUpRight, Linkedin, Github, X, Menu, Sparkles, Terminal, Layers, Cpu } from "lucide-react";
import { useState, useEffect } from "react";

/* ─── Nav Data ───────────────────────────────────────────── */
const navLinks = [
  { label: "Home",       number: "01", href: "#top" },
  { label: "About",      number: "02", href: "#about" },
  { label: "Skills",     number: "03", href: "#skills" },
  { label: "Projects",   number: "04", href: "#projects" },
  { label: "Experience", number: "05", href: "#experience" },
  { label: "Contact",    number: "06", href: "#contact" },
];

/* ─── Orb gradient (shared) ─────────────────────────────── */
const ORB_GRADIENT =
  "radial-gradient(circle at 32% 30%, #ffb25c 0%, #ff5c9a 40%, #6b4dff 78%, #1b0f5c 100%)";

/* ─── Fade-up animation variant ─────────────────────────── */
const fadeUp = (delay = 0) => ({
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, delay, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
});

/* ─── Navigation ─────────────────────────────────────────── */
const Nav = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("#top");

  // Close overlay on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Lock body scroll when overlay open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  return (
    <>
      {/* Fixed bar */}
      <nav
        className="fixed top-0 left-0 right-0 h-20 z-50 flex items-center justify-between px-5 sm:px-8 lg:px-12"
        style={{
          background: "rgba(6,6,8,0.80)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(255,255,255,0.07)",
        }}
      >
        {/* Brand */}
        <a
          href="#top"
          className="flex items-center gap-2.5 select-none"
          aria-label="Saran Jaya Thilak — home"
        >
          <div
            className="w-7 h-7 rounded-full shrink-0"
            style={{ background: ORB_GRADIENT }}
            aria-hidden="true"
          />
          <span
            className="text-sm font-medium text-[#f2efe9] leading-none"
            style={{ fontFamily: "var(--font-space-grotesk, sans-serif)" }}
          >
            Saran
          </span>
          <span
            className="text-[18px] text-[#f2efe9]/70 leading-none italic"
            style={{ fontFamily: "var(--font-instrument-serif, Georgia, serif)" }}
          >
            Jaya Thilak
          </span>
        </a>

        {/* Desktop pill nav */}
        <div
          className="hidden lg:flex items-center gap-0.5 px-2 py-1.5 rounded-full"
          style={{
            border: "1px solid rgba(255,255,255,0.15)",
            background: "rgba(6,6,8,0.50)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
          }}
        >
          {navLinks.map((link) => {
            const isActive = active === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setActive(link.href)}
                className="relative px-3.5 py-1.5 text-xs font-medium uppercase tracking-widest rounded-full transition-colors duration-150"
                style={{
                  color: isActive ? "#ffffff" : "rgba(255,255,255,0.60)",
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId="hero-nav-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-white/12 border border-white/15 -z-10"
                  />
                )}
                {link.label}
              </a>
            );
          })}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          <a
            href="mailto:saranjthilak@gmail.com"
            className="hidden lg:inline-flex items-center gap-2 text-xs rounded-full"
            style={{
              border: "1px solid rgba(255,255,255,0.15)",
              background: "rgba(255,255,255,0.03)",
              color: "#f2efe9",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
              padding: "0.5rem 1rem",
              fontWeight: 500,
              transition: "border-color 0.2s ease, background 0.2s ease",
            }}
          >
            Let&apos;s talk ↗
          </a>

          {/* Hamburger (mobile) */}
          <button
            onClick={() => setMenuOpen(true)}
            className="lg:hidden flex items-center justify-center rounded-full text-[#f2efe9]"
            style={{
              width: 44,
              height: 44,
              border: "1px solid rgba(255,255,255,0.15)",
              background: "rgba(255,255,255,0.03)",
            }}
            aria-label="Open navigation"
          >
            <Menu size={18} />
          </button>
        </div>
      </nav>

      {/* Mobile full-screen overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-[100] flex flex-col"
            style={{ background: "#060608" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {/* Close button */}
            <div className="flex justify-end p-6">
              <button
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-center text-[#f2efe9]"
                style={{
                  width: 44,
                  height: 44,
                  border: "1px solid rgba(255,255,255,0.15)",
                  background: "rgba(255,255,255,0.03)",
                  borderRadius: "50%",
                }}
                aria-label="Close navigation"
              >
                <X size={18} />
              </button>
            </div>

            {/* Nav items */}
            <div className="flex-1 flex flex-col justify-center px-10 gap-0">
              {navLinks.map((link, i) => (
                <div key={link.href}>
                  <motion.a
                    href={link.href}
                    onClick={() => { setActive(link.href); setMenuOpen(false); }}
                    className="flex items-baseline gap-5 py-6 group"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <span
                      className="eyebrow"
                      style={{ color: "rgba(143,140,153,0.5)", fontSize: 11, lineHeight: 1 }}
                    >
                      {link.number}
                    </span>
                    <span
                      className="text-[2.5rem] leading-none group-hover:text-[#ff5c9a] transition-colors duration-200"
                      style={{
                        fontFamily: "var(--font-instrument-serif, Georgia, serif)",
                        fontWeight: 400,
                        color: "#f2efe9",
                      }}
                    >
                      {link.label}
                    </span>
                  </motion.a>
                  {i < navLinks.length - 1 && (
                    <div className="hairline" />
                  )}
                </div>
              ))}
            </div>

            {/* Email bottom-left */}
            <div className="p-10">
              <a
                href="mailto:saranjthilak@gmail.com"
                className="eyebrow"
                style={{ color: "rgba(143,140,153,0.7)" }}
              >
                SARANJTHILAK@GMAIL.COM ↗
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

/* ─── Main Hero Section ──────────────────────────────────── */
const HeroSection = () => {
  return (
    <div
      id="top"
      className="relative min-h-[100svh] overflow-hidden text-[#f2efe9] flex flex-col justify-end"
    >
      {/* ── Navigation ── */}
      <Nav />

      {/* ── Hero Content ── */}
      <section
        className="relative z-10 flex-1 flex items-center pt-28 pb-20"
        style={{ maxWidth: "92rem", margin: "0 auto", width: "100%", padding: "7rem 1.25rem 5.5rem" }}
      >
        <style>{`
          @media (min-width: 640px)  { .hero-shell { padding-left: 2rem !important; padding-right: 2rem !important; } }
          @media (min-width: 1024px) { .hero-shell { padding-left: 3rem !important; padding-right: 3rem !important; } }
        `}</style>
        <div className="hero-shell w-full" style={{ maxWidth: "92rem", margin: "0 auto" }}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">

            {/* Left 7 Cols: Editorial Headline + CTAs + Stats */}
            <div className="lg:col-span-7 min-w-0">

              {/* Modern Glass Status Pill */}
              <motion.div
                className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-white/12 bg-white/[0.04] backdrop-blur-md mb-8"
                variants={fadeUp(0.1)}
                initial="hidden"
                animate="visible"
              >
                <span className="pulse-dot" aria-hidden="true" />
                <span
                  className="eyebrow"
                  style={{ color: "#c4c1cc" }}
                >
                  DATA ENGINEER &amp; GENAI SPECIALIST · BERLIN
                </span>
              </motion.div>

              {/* H1 — masked staggered line reveal */}
              <h1
                className="display"
                style={{
                  fontSize: "clamp(3.25rem, 6.4vw, 6rem)",
                  color: "#f2efe9",
                  maxWidth: "14ch",
                }}
              >
                <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
                  <motion.span
                    className="block"
                    initial={{ y: "110%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    transition={{ duration: 0.85, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  >
                    Hello, I&apos;m Saran.
                  </motion.span>
                </span>
                <span className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
                  <motion.span
                    className="block"
                    initial={{ y: "110%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    transition={{ duration: 0.85, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  >
                    I build{" "}
                    <em
                      className="grad-text not-italic"
                      style={{ fontStyle: "italic" }}
                    >
                      intelligent
                    </em>{" "}
                    things.
                  </motion.span>
                </span>
              </h1>

              {/* Subtitle */}
              <motion.p
                className="mt-6 text-base sm:text-lg max-w-xl leading-relaxed"
                style={{
                  color: "rgba(242,239,233,0.68)",
                  fontFamily: "var(--font-space-grotesk, sans-serif)",
                }}
                variants={fadeUp(0.3)}
                initial="hidden"
                animate="visible"
              >
                Data Engineer. AI/ML Engineer. GenAI Builder. Turning complex technology
                into resilient, production-grade systems.
              </motion.p>

              {/* CTA Row */}
              <motion.div
                className="flex flex-wrap items-center gap-3.5 sm:gap-4 mt-9"
                variants={fadeUp(0.4)}
                initial="hidden"
                animate="visible"
              >
                {/* Primary */}
                <a href="#projects" className="btn-primary">
                  Explore my work <ArrowDown size={15} />
                </a>

                {/* Ghost — resume */}
                <a
                  href="/Saran-Jaya-Thilak-Resume.pdf"
                  download
                  className="btn-ghost"
                >
                  <Download size={15} />
                  Download resume
                </a>

                {/* LinkedIn */}
                <a
                  href="https://linkedin.com/in/saranjthilak"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="flex items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-[#f2efe9] hover:border-white/40 hover:bg-white/10 hover:-translate-y-0.5 transition-all duration-200"
                  style={{ width: 44, height: 44 }}
                >
                  <Linkedin size={16} />
                </a>

                {/* GitHub */}
                <a
                  href="https://github.com/saranjthilak"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="flex items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-[#f2efe9] hover:border-white/40 hover:bg-white/10 hover:-translate-y-0.5 transition-all duration-200"
                  style={{ width: 44, height: 44 }}
                >
                  <Github size={16} />
                </a>
              </motion.div>

              {/* Stats Row — crisp 3-col on mobile, relaxed flex on sm+ */}
              <motion.div
                className="mt-10 grid grid-cols-3 gap-4 sm:flex sm:flex-wrap sm:gap-12 pt-8 border-t border-white/10"
                variants={fadeUp(0.5)}
                initial="hidden"
                animate="visible"
              >
                {[
                  { value: "10+", label: "YEARS EXP", shortLabel: "YEARS EXP" },
                  { value: "2",   label: "IEEE PAPERS", shortLabel: "IEEE PAPERS" },
                  { value: "5+",  label: "CERTIFICATIONS", shortLabel: "CERTS" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="flex flex-col gap-1.5 border-l border-white/20 pl-3 sm:pl-5 min-w-0"
                  >
                    <span
                      className="display text-3xl sm:text-5xl text-[#f2efe9] leading-none"
                    >
                      {stat.value}
                    </span>
                    <span className="eyebrow text-[9px] sm:text-[11px] tracking-[0.14em] sm:tracking-[0.22em] whitespace-nowrap" style={{ color: "#8f8c99" }}>
                      <span className="sm:hidden">{stat.shortLabel}</span>
                      <span className="hidden sm:inline">{stat.label}</span>
                    </span>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Right 5 Cols: Modern Bento System Card (Desktop) */}
            <motion.div
              className="hidden lg:block lg:col-span-5 min-w-0"
              initial={{ opacity: 0, y: 28, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="relative rounded-[28px] border border-white/12 bg-white/[0.03] backdrop-blur-xl p-7 shadow-[0_24px_80px_rgba(0,0,0,0.55)] overflow-hidden">
                {/* Top gradient hairline */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[1.5px]"
                  style={{ background: "linear-gradient(90deg, transparent, #8f7bff, #ff5c9a, #ffb25c, transparent)" }}
                />

                {/* Card header */}
                <div className="flex items-center justify-between gap-3 pb-5 border-b border-white/10">
                  <div className="flex items-center gap-2.5">
                    <span className="h-2 w-2 rounded-full bg-[#7cffb2] shadow-[0_0_10px_#7cffb2]" />
                    <span className="eyebrow text-[#f2efe9]">SYSTEMS SNAPSHOT</span>
                  </div>
                  <span className="font-mono text-[10px] tracking-widest text-white/40">BERLIN · UTC+1</span>
                </div>

                {/* Core capability tiles */}
                <div className="grid grid-cols-2 gap-3 my-6">
                  {[
                    { icon: Sparkles, title: "GenAI & RAG", metric: "25% faster ops", accent: "#8f7bff" },
                    { icon: Layers, title: "Data Pipelines", metric: "99.9% SLA", accent: "#ff5c9a" },
                    { icon: Cpu, title: "Triton MLOps", metric: "Quantized CLIP", accent: "#ffb25c" },
                    { icon: Terminal, title: "Cloud & IaC", metric: "~20% AWS saved", accent: "#60a5fa" },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.title}
                        className="group rounded-2xl border border-white/10 bg-[#060608]/60 p-4 transition-all duration-300 hover:border-white/25 hover:bg-white/[0.05]"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span
                            className="grid h-8 w-8 place-items-center rounded-xl border border-white/10 bg-white/[0.04]"
                            style={{ color: item.accent }}
                          >
                            <Icon className="h-4 w-4" strokeWidth={1.75} />
                          </span>
                          <span
                            className="h-1.5 w-1.5 rounded-full opacity-70 group-hover:opacity-100 transition-opacity"
                            style={{ background: item.accent }}
                          />
                        </div>
                        <p className="text-sm font-medium text-[#f2efe9]">{item.title}</p>
                        <p className="font-mono text-[10px] tracking-wider text-white/50 mt-1">{item.metric}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Currently / CTA footer */}
                <div className="pt-5 border-t border-white/10 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-white/40">Focus</p>
                    <p className="text-xs text-[#f2efe9]/80 mt-0.5">Production AI &amp; Distributed Data</p>
                  </div>
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-[#f2efe9] hover:border-white/35 hover:bg-white/10 transition-all"
                  >
                    Collaborate <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ── Bottom strip ── */}
      <div
        className="absolute bottom-0 left-0 right-0 flex justify-between items-center px-5 sm:px-8 lg:px-12 py-4"
        style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}
      >
        <span className="eyebrow text-[9px] sm:text-[11px] tracking-[0.12em] sm:tracking-[0.22em] whitespace-nowrap" style={{ color: "#8f8c99" }}>
          SCROLL TO EXPLORE
        </span>
        <a
          href="mailto:saranjthilak@gmail.com"
          className="eyebrow text-[9px] sm:text-[11px] tracking-[0.12em] sm:tracking-[0.22em] whitespace-nowrap hover:text-[#f2efe9] transition-colors"
          style={{ color: "#8f8c99", textDecoration: "none" }}
        >
          SARANJTHILAK@GMAIL.COM ↗
        </a>
      </div>
    </div>
  );
};

export default HeroSection;
