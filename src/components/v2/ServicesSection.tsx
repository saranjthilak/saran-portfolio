"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import FadeIn from "./FadeIn";

const EASE = [0.16, 1, 0.3, 1] as const;

const ACCORDION_ITEMS = [
  {
    number: "01",
    title: "Data Engineering Architecture",
    description:
      "Resilient ETL/ELT pipelines with Apache Airflow and dbt, data contracts, idempotent processing, and streaming ingestion into analytical warehouses.",
    tags: ["Airflow", "dbt", "BigQuery", "Snowflake", "ETL/ELT"],
  },
  {
    number: "02",
    title: "GenAI & RAG Systems",
    description:
      "Grounded, citation-backed responses with semantic and keyword retrieval, cross-encoder reranking, and answer guardrails via LangChain and FAISS.",
    tags: ["LangChain", "Vector DB", "FAISS", "Guardrails", "Reranking"],
  },
  {
    number: "03",
    title: "Model Operations & Serving",
    description:
      "Model registration, quantized inference, canary routing, and drift monitoring using NVIDIA Triton, MLflow, and FastAPI.",
    tags: ["MLflow", "Triton", "Quantization", "Docker", "Model Registry"],
  },
  {
    number: "04",
    title: "Cloud Topology & IaC",
    description:
      "Cloud infrastructure with Terraform and Kubernetes, security, cost visibility, and repeatable deployments as design considerations.",
    tags: ["Terraform", "AWS", "GCP", "Kubernetes", "FinOps"],
  },
  {
    number: "05",
    title: "Mission-Critical Ops & High Availability",
    description:
      "High-availability operations with failover design, Prometheus/Grafana telemetry, incident response, and circuit-breaker remediation.",
    tags: ["High Availability", "Prometheus", "Grafana", "Incident SRE", "Failover"],
  },
  {
    number: "06",
    title: "Full-Stack AI Interfaces",
    description:
      "AI services connected to reactive clients through FastAPI, type-safe React interfaces, and WebSocket token streaming.",
    tags: ["FastAPI", "React", "Next.js", "TypeScript", "WebSocket"],
  },
];

const CLUSTERS = [
  {
    number: "01",
    title: "Generative AI & RAG",
    description:
      "RAG systems, LangChain orchestration, embeddings, reranking, and grounded LLM responses.",
    chips: ["LangChain", "RAG", "LLMs", "Embeddings", "ChromaDB"],
    color: "#8f7bff",
    span: "lg:col-span-3",
  },
  {
    number: "02",
    title: "AI & Machine Learning",
    description:
      "CLIP, FAISS vector search, model serving, and inference pipelines.",
    chips: ["CLIP", "FAISS", "Triton", "Python", "HuggingFace"],
    color: "#ff5c9a",
    span: "lg:col-span-3",
  },
  {
    number: "03",
    title: "Data Engineering",
    description:
      "Airflow, dbt, BigQuery, ETL/ELT pipelines and data warehousing.",
    chips: ["Airflow", "DBT", "BigQuery", "GCP", "Looker Studio"],
    color: "#ffb25c",
    span: "lg:col-span-2",
  },
  {
    number: "04",
    title: "Cloud Infrastructure",
    description:
      "AWS, Terraform, Kubernetes, Docker, and infrastructure as code.",
    chips: ["AWS", "Terraform", "Kubernetes", "Docker", "Prometheus"],
    color: "#6fe6ff",
    span: "lg:col-span-2",
  },
  {
    number: "05",
    title: "Backend Development",
    description:
      "FastAPI, React, TypeScript, APIs and full-stack AI interfaces.",
    chips: ["FastAPI", "React", "TypeScript", "Python", "PostgreSQL"],
    color: "#7cffb2",
    span: "lg:col-span-2",
  },
];

export default function ServicesSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const prefersReducedMotion = useReducedMotion();

  const toggle = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="relative bg-[#060608] py-28 sm:py-40"
    >
      <div className="shell">
        {/* Section Header */}
        <div className="hairline" />
        <div className="grid grid-cols-12 gap-6 py-8">
          <div className="col-span-12 lg:col-span-3">
            <FadeIn delay={0} y={16}>
              <span className="eyebrow">02 / Skills</span>
            </FadeIn>
          </div>
          <div className="col-span-12 lg:col-span-9">
            <FadeIn delay={0.08} y={24}>
              <h2
                id="skills-heading"
                className="display text-[clamp(2.6rem,6.2vw,6rem)] text-[#f2efe9]"
              >
                Systems I design,
                <br />
                <em className="grad-text italic">build and run.</em>
              </h2>
            </FadeIn>
          </div>
        </div>
        <div className="hairline" />

        {/* Part A: 6-Row Interactive Accordion */}
        <div className="mt-14 border-b border-white/10">
          {ACCORDION_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.number} className="border-t border-white/10">
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  aria-expanded={isOpen}
                  aria-controls={`skill-panel-${item.number}`}
                  className="group w-full flex items-center justify-between gap-6 py-7 sm:py-8 text-left cursor-pointer"
                >
                  <div className="flex items-baseline gap-5 sm:gap-10 min-w-0">
                    <span className="eyebrow shrink-0">{item.number}</span>
                    <span
                      className={`display text-2xl sm:text-4xl lg:text-[2.65rem] transition-colors ${
                        isOpen
                          ? "grad-text italic"
                          : "text-[#f2efe9] group-hover:text-white"
                      }`}
                    >
                      {item.title}
                    </span>
                  </div>

                  <span
                    aria-hidden="true"
                    className={`w-10 h-10 shrink-0 rounded-full border flex items-center justify-center transition-all duration-300 ${
                      isOpen
                        ? "bg-[#f2efe9] border-[#f2efe9] text-[#060608] rotate-45"
                        : "border-white/20 text-[#f2efe9] group-hover:border-white/50"
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`skill-panel-${item.number}`}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { height: 0, opacity: 0 }
                      }
                      animate={{ height: "auto", opacity: 1 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { height: 0, opacity: 0 }
                      }
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.35,
                        ease: EASE,
                      }}
                      className="overflow-hidden"
                    >
                      <div className="pb-8 sm:pl-16">
                        <p className="text-base sm:text-lg leading-relaxed text-[#8f8c99] max-w-3xl">
                          {item.description}
                        </p>
                        <div className="flex flex-wrap gap-2 mt-5">
                          {item.tags.map((tag) => (
                            <span key={tag} className="chip">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Part B: 5 Colored Skill Cluster Cards */}
        <div className="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {CLUSTERS.map((cluster, idx) => (
            <FadeIn
              key={cluster.number}
              delay={0.06 * idx}
              y={20}
              className={cluster.span}
            >
              <article className="panel relative h-full overflow-hidden p-7 sm:p-8 group flex flex-col justify-between">
                {/* Colored top-right glow orb */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full blur-3xl opacity-25 transition-all duration-500 group-hover:opacity-45 group-hover:scale-125"
                  style={{ background: cluster.color }}
                />

                <div className="relative z-10">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{
                        background: cluster.color,
                        boxShadow: `0 0 10px ${cluster.color}`,
                      }}
                    />
                    <span className="eyebrow">CLUSTER {cluster.number}</span>
                  </div>

                  <h3 className="display text-3xl sm:text-4xl text-[#f2efe9] mt-4">
                    {cluster.title}
                  </h3>

                  <p className="text-[#8f8c99] text-sm sm:text-base leading-relaxed mt-3">
                    {cluster.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 mt-6 relative z-10">
                  {cluster.chips.map((chip) => (
                    <span key={chip} className="chip">
                      {chip}
                    </span>
                  ))}
                </div>
              </article>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
