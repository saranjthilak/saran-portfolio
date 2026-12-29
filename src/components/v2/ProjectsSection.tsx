"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { projects, type Project } from "@/data/portfolio";
import EditorialHeading from "./EditorialHeading";
import FadeIn from "./FadeIn";
import styles from "./ProjectsSection.module.css";
import ProjectDiagram from "./ProjectDiagram";
import { Boxes, ArrowUpRight, Check, Copy, Github, X } from "lucide-react";

const EASE = [0.16, 1, 0.3, 1] as const;

/* ── Case Study Modal ────────────────────────────────────────────────────── */
function ProjectModal({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const element = dialog.current!;
    const overflow = document.documentElement.style.overflow;
    element.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      element.close();
      document.documentElement.style.overflow = overflow;
    };
  }, []);

  const code = useRef<HTMLElement>(null);
  const [copyState, setCopyState] = useState<"idle" | "pending" | "copied" | "manual">("idle");
  useEffect(() => {
    if (copyState !== "copied") return;
    const timer = window.setTimeout(() => setCopyState("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  const handleCopy = async () => {
    setCopyState("pending");
    try {
      await navigator.clipboard.writeText(project.codeSnippet.code);
      setCopyState("copied");
    } catch {
      if (!code.current) return;
      window.getSelection()?.selectAllChildren(code.current);
      setCopyState("manual");
    }
  };

  return (
    <motion.dialog
      ref={dialog}
      aria-labelledby="case-study-title"
      onCancel={event => { event.preventDefault(); onClose(); }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 m-0 h-full w-full max-h-none max-w-none cursor-auto open:flex items-center justify-center bg-black/80 p-4 sm:p-6 backdrop-blur-md backdrop:bg-transparent"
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

        <span className="eyebrow block pr-12">{project.source}</span>
        <h3 id="case-study-title" className="display text-4xl sm:text-5xl text-[#f2efe9] mt-3 pr-12">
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
          <div className="flex flex-wrap items-center justify-between gap-x-2 px-4 py-2 border-b border-white/10">
            <span className="font-mono text-xs break-all text-[#b5b6c8]">
              {project.codeSnippet.filename}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              disabled={copyState === "pending"}
              className="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs text-[#f2efe9]/80 hover:text-[#f2efe9]"
            >
              {copyState === "copied" ? <Check size={15} className="text-[#7cffb2]" /> : <Copy size={15} />}
              {copyState === "copied" ? "Copied" : copyState === "pending" ? "Copying…" : "Copy"}
            </button>
          </div>
          <div role="status" className={copyState === "manual" ? "px-4 pt-3 text-sm text-amber-200" : "sr-only"}>
            {copyState === "manual" ? "Automatic copy failed. Use your device’s Copy command on the selected code." :
              copyState === "copied" ? "Code copied to clipboard." : ""}
          </div>
          <pre className="p-4 overflow-x-auto font-mono text-xs leading-relaxed text-[#f2efe9]/85">
            <code ref={code}>{project.codeSnippet.code}</code>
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
    </motion.dialog>
  );
}

function FeaturedProject({
  project, index, onOpen,
}: {
  project: Project;
  index: number;
  onOpen: () => void;
}) {
  const slide = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = slide.current;
    if (!element) return;
    // Pin tall cards only after their bottom controls have scrolled into view.
    const observer = new ResizeObserver(() => {
      element.style.setProperty("--slide-height", element.offsetHeight + "px");
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const [technical, setTechnical] = useState(false);
  const id = `project-${index}`;
  const showDiagram = () => {
    setTechnical(true);
    requestAnimationFrame(() => {
      const element = slide.current;
      const stack = element?.parentElement;
      if (!element || !stack) return;
      if (getComputedStyle(element).position === "sticky") {
        // Sticky cards share equal grid rows. Return to this card's normal
        // position before the next card can overlap its diagram controls.
        const rowTop = stack.getBoundingClientRect().top + index * element.offsetHeight;
        const offset = rowTop + Math.max(0, element.offsetHeight - innerHeight);
        if (Math.abs(offset) > 2) window.scrollBy({ top: offset, behavior: "instant" });
      } else {
        document.getElementById(id+"-visual")?.scrollIntoView({ block: "center", behavior: "instant" });
      }
    });
  };
  return (
    <div ref={slide} className={styles.slide}>
      <article className={styles.card} aria-labelledby={id}>
        <div className={styles.copy}>
          <div className={styles.meta}>
            <span>{String(index + 1).padStart(2, "0")} // {project.category}</span>
            <span>{project.pipeline.length} stages</span>
          </div>
          <h3 id={id} className="display italic mt-4 text-[clamp(2.15rem,3.5vw,3.5rem)] leading-[1.04] text-balance">
            {project.title}
          </h3>
          <p className="mt-2 text-sm sm:text-base text-white/65">{project.source}</p>
          <div role="group" aria-label={`${project.title} details`} className={styles.switcher}>
            {["Overview", "Architecture & Stack"].map((label, i) => (
              <button key={label} type="button" aria-pressed={technical === Boolean(i)}
                aria-controls={`${id}-details ${id}-visual`} onClick={i ? showDiagram : () => setTechnical(false)}>
                {label}
              </button>
            ))}
          </div>
          <div className={styles.details} id={`${id}-details`}>
            <div aria-hidden={technical}>
              <p>{project.description}</p>
              <dl className={styles.metrics}>
                {project.metrics.slice(0, 2).map(metric => (
                  <div key={metric.label}>
                    <dt>{metric.label}</dt>
                    <dd className="display">{metric.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div aria-hidden={!technical}>
              <p>{project.approach}</p>
              <dl className={styles.spec}>
                {(["input", "storage", "serving"] as const).map(key => (
                  <div key={key}><dt>{key}</dt><dd>{project.architecture[key]}</dd></div>
                ))}
              </dl>
            </div>
          </div>
          <ul className={styles.skills}>
            {project.skills.map(skill => <li key={skill}>{skill}</li>)}
          </ul>
          <div className={styles.actions}>
            <button type="button" onClick={onOpen} className="btn-primary">
              View case study <ArrowUpRight size={15} />
            </button>
            <a href={project.url} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              <Github size={15} /> Source
            </a>
          </div>
        </div>
        <div className={styles.visual} id={id+"-visual"}>
          {technical ? (
            <ProjectDiagram project={project} onBack={() => setTechnical(false)} />
          ) : (
            <>
              <button type="button" className={styles.art} onClick={onOpen} aria-label={`Open ${project.title} case study`}>
                <img src={project.image} alt="" loading="lazy" />
                <span><ArrowUpRight size={20} /></span>
              </button>
              <button className={styles.explore} type="button" onClick={showDiagram}>
                <Boxes size={17} /> Explore 3D pipeline
              </button>
            </>
          )}
        </div>
      </article>
    </div>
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
      className="relative py-28 sm:py-40"
    >
      <div className="shell">
        <div className="hairline" />
        <div className="grid grid-cols-12 gap-6 py-8">
          <div className="col-span-12 lg:col-span-3">
            <FadeIn delay={0} y={16}>
              <span className="eyebrow">03 / Projects</span>
            </FadeIn>
          </div>
          <div className="col-span-12 lg:col-span-9">
            <EditorialHeading
              id="projects-heading"
              lead="Selected work,"
              accent="built for production."
            />
          </div>
        </div>
        <div className="hairline" />
        <div className={styles.stack}>
          {featuredProjects.map((project, index) => (
            <FeaturedProject key={project.title} project={project} index={index}
              onOpen={() => setSelectedProject(project)} />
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
