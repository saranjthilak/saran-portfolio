"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { projects, type Project } from "@/data/portfolio";
import FadeIn from "./FadeIn";
import { ArrowUpRight, Check, Copy, Github, X } from "lucide-react";

const EASE = [0.16, 1, 0.3, 1] as const;

/* ── Case Study Modal ────────────────────────────────────────────────────── */
function ProjectModal({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(project.codeSnippet.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 sm:p-6 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.97 }}
        transition={{ duration: 0.35, ease: EASE }}
        className="panel relative w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6 sm:p-10 text-[#f2efe9]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close case study"
          className="absolute top-6 right-6 w-10 h-10 rounded-full border border-white/15 bg-white/[0.04] flex items-center justify-center text-[#f2efe9] hover:bg-[#f2efe9] hover:text-[#060608] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <span className="eyebrow">{project.source}</span>
        <h3 className="display text-4xl sm:text-5xl text-[#f2efe9] mt-3 pr-12">
          {project.title}
        </h3>
        <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#8f8c99]">
          {project.description}
        </p>

        {/* Metrics */}
        <div className="mt-8 grid grid-cols-3 gap-4 border-y border-white/10 py-6">
          {project.metrics.map((m) => (
            <div key={m.label}>
              <div className="display text-3xl sm:text-4xl grad-text italic">
                {m.value}
              </div>
              <div className="eyebrow mt-1">{m.label}</div>
            </div>
          ))}
        </div>

        {/* Problem / Approach / Result */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="eyebrow mb-2">Problem</div>
            <p className="text-sm leading-relaxed text-[#8f8c99]">
              {project.problem}
            </p>
          </div>
          <div>
            <div className="eyebrow mb-2">Approach</div>
            <p className="text-sm leading-relaxed text-[#8f8c99]">
              {project.approach}
            </p>
          </div>
          <div>
            <div className="eyebrow mb-2">Result</div>
            <p className="text-sm leading-relaxed text-[#8f8c99]">
              {project.result}
            </p>
          </div>
        </div>

        {/* Architecture Spec */}
        <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.02] p-5">
          <div className="eyebrow mb-3">Architecture Spec</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-[#8f8c99]">Input: </span>
              <span className="text-[#f2efe9]">{project.architecture.input}</span>
            </div>
            <div>
              <span className="text-[#8f8c99]">Processing: </span>
              <span className="text-[#f2efe9]">{project.architecture.processing}</span>
            </div>
            <div>
              <span className="text-[#8f8c99]">Storage: </span>
              <span className="text-[#f2efe9]">{project.architecture.storage}</span>
            </div>
            <div>
              <span className="text-[#8f8c99]">Serving: </span>
              <span className="text-[#f2efe9]">{project.architecture.serving}</span>
            </div>
          </div>
        </div>

        {/* Code Snippet */}
        <div className="mt-8 rounded-2xl border border-white/10 bg-[#060608] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <span className="font-mono text-xs text-[#8f8c99]">
              {project.codeSnippet.filename}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#f2efe9]/70 hover:text-[#f2efe9]"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#7cffb2]" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <pre className="p-4 overflow-x-auto font-mono text-xs leading-relaxed text-[#f2efe9]/85">
            <code>{project.codeSnippet.code}</code>
          </pre>
        </div>

        {/* Footer Actions */}
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            <Github className="w-4 h-4" />
            View on GitHub
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── Main Projects Section ───────────────────────────────────────────────── */
export default function ProjectsSection() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const featuredProjects = projects.slice(0, 4);
  const secondaryProjects = projects.slice(4);

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative bg-[#060608] py-28 sm:py-40"
    >
      <div className="shell">
        {/* Section Header */}
        <div className="hairline" />
        <div className="grid grid-cols-12 gap-6 py-8">
          <div className="col-span-12 lg:col-span-3">
            <FadeIn delay={0} y={16}>
              <span className="eyebrow">03 / Projects</span>
            </FadeIn>
          </div>
          <div className="col-span-12 lg:col-span-9">
            <FadeIn delay={0.08} y={24}>
              <h2
                id="projects-heading"
                className="display text-[clamp(2.6rem,6.2vw,6rem)] text-[#f2efe9]"
              >
                Selected work,
                <br />
                <em className="grad-text italic">built for production.</em>
              </h2>
            </FadeIn>
          </div>
        </div>
        <div className="hairline" />

        {/* Part A: Sticky-Stacking 4 Featured Case Study Cards */}
        <div className="mt-16 space-y-10 lg:space-y-0">
          {featuredProjects.map((project, index) => (
            <div
              key={project.title}
              className="lg:sticky lg:top-0 lg:h-screen lg:flex lg:items-center"
              style={{ zIndex: 10 + index }}
            >
              <div className="panel w-full lg:h-[min(72vh,640px)] grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-10 items-center overflow-hidden">
                {/* Left 5 Cols: Metadata & Actions */}
                <div className="lg:col-span-5 flex flex-col justify-between h-full">
                  <div>
                    <div className="eyebrow">
                      {String(index + 1).padStart(2, "0")} — {project.source}
                    </div>
                    <h3 className="display text-4xl sm:text-5xl text-[#f2efe9] mt-4">
                      {project.title}
                    </h3>
                    <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#8f8c99]">
                      {project.description}
                    </p>
                    <div className="mt-6 flex flex-wrap gap-2">
                      {project.skills.map((skill) => (
                        <span key={skill} className="chip">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="btn-primary"
                    >
                      View case study
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ghost"
                    >
                      <Github className="w-4 h-4" />
                      Source
                    </a>
                  </div>
                </div>

                {/* Right 7 Cols: Artwork */}
                <div className="lg:col-span-7 h-64 sm:h-80 lg:h-full rounded-[20px] overflow-hidden border border-white/10 bg-[#0b0b10] group relative">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#060608]/50 via-transparent to-transparent" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Part B: 2-Column Secondary Project Grid */}
        {secondaryProjects.length > 0 && (
          <div
            data-testid="more-projects"
            className="mt-20 grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {secondaryProjects.map((project, idx) => (
              <FadeIn key={project.title} delay={0.08 * idx} y={24}>
                <div
                  onClick={() => setSelectedProject(project)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedProject(project);
                    }
                  }}
                  className="panel group p-6 sm:p-8 cursor-pointer transition-colors hover:border-white/25"
                >
                  <div className="aspect-[16/10] rounded-[20px] overflow-hidden border border-white/10 bg-[#0b0b10] mb-6">
                    <img
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="eyebrow">{project.source}</span>
                      <h3 className="display text-3xl sm:text-4xl text-[#f2efe9] mt-2">
                        {project.title}
                      </h3>
                    </div>
                    <span className="w-11 h-11 shrink-0 rounded-full border border-white/15 flex items-center justify-center text-[#f2efe9] transition-all duration-300 group-hover:bg-[#f2efe9] group-hover:text-[#060608] group-hover:rotate-45">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#8f8c99]">
                    {project.description}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>
        )}
      </div>

      {/* Case Study Modal */}
      <AnimatePresence>
        {selectedProject && (
          <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
