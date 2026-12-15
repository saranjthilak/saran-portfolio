"use client";

import { ArrowUpRight } from "lucide-react";
import { certifications } from "@/data/portfolio";
import FadeIn from "./FadeIn";
import EditorialHeading from "./EditorialHeading";

interface CertMeta {
  code: string;
  tier: string;
  focus: string;
  url: string;
  accent: string;
}

const CERT_META: Record<string, CertMeta> = {
  "AWS Certified Solutions Architect": {
    code: "AWS",
    tier: "Associate",
    focus: "Multi-AZ Cloud & HA Architecture",
    url: "https://aws.amazon.com/certification/certified-solutions-architect-associate/",
    accent: "#ffb25c",
  },
  "OCI 2025 Certified Generative AI Professional": {
    code: "OCI",
    tier: "Professional",
    focus: "Enterprise LLMs & RAG Deployment",
    url: "https://education.oracle.com/",
    accent: "#ff5c9a",
  },
  "OCI 2025 Certified AI Foundations Associate": {
    code: "OCI",
    tier: "Associate",
    focus: "Core ML, Deep Learning & AI Ops",
    url: "https://education.oracle.com/",
    accent: "#8f7bff",
  },
  "LangChain Application Development": {
    code: "DL.AI",
    tier: "Certificate",
    focus: "Agentic Workflows & Tool Calling",
    url: "https://www.deeplearning.ai/",
    accent: "#7cffb2",
  },
  "Terraform Basics": {
    code: "HCP",
    tier: "Certificate",
    focus: "Declarative IaC & State Locking",
    url: "https://developer.hashicorp.com/certifications",
    accent: "#8f7bff",
  },
  "SQL for Data Science": {
    code: "UCD",
    tier: "Certificate",
    focus: "Analytical Querying & Modeling",
    url: "https://www.coursera.org/uc-davis",
    accent: "#60a5fa",
  },
};

export default function CertificationsSection() {
  return (
    <section
      id="certifications"
      aria-labelledby="certifications-heading"
      className="relative py-28 sm:py-40"
    >
      <div className="shell">
        {/* Section Header */}
        <div className="hairline" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 py-8">
          <div className="lg:col-span-3 min-w-0">
            <FadeIn delay={0} y={16}>
              <span className="eyebrow">07 / Certifications</span>
            </FadeIn>
          </div>
          <div className="lg:col-span-9 min-w-0">
            <EditorialHeading
              id="certifications-heading"
              lead="Credentials,"
              accent="earned."
              breakLine={false}
            />
          </div>
        </div>
        <div className="hairline" />

        {/* Blunt summary strip */}
        <FadeIn delay={0.1} y={16}>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border border-white/15 bg-white/[0.02] px-5 py-3.5">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-[#7cffb2] pulse-dot" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#f2efe9]">
                {String(certifications.length).padStart(2, "0")} Verified Credentials
              </span>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8f8c99]">
              Cloud · GenAI · IaC · Data
            </span>
          </div>
        </FadeIn>

        {/* Stark 3-Column × 2-Row Brutalist-Editorial Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-l border-white/15">
          {certifications.map((cert, idx) => {
            const meta = CERT_META[cert.title] ?? {
              code: cert.issuer.slice(0, 3).toUpperCase(),
              tier: cert.level ?? "Certificate",
              focus: "Verified Technical Credential",
              url: "#",
              accent: "#8f7bff",
            };
            const tier = cert.level ?? meta.tier;

            return (
              <FadeIn key={cert.title} delay={0.04 * idx} y={16}>
                <a
                  href={meta.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative h-full min-h-[250px] p-7 sm:p-8 border-r border-b border-white/15 bg-[#060608]/55 flex flex-col justify-between transition-colors duration-200 hover:bg-white/[0.045]"
                >
                  {/* Top sharp accent bar on hover */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100"
                    style={{ background: meta.accent }}
                  />

                  {/* Top row: Index + Code + Tier */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="font-mono text-xs font-semibold tracking-widest"
                        style={{ color: meta.accent }}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="text-white/20 font-mono text-xs">/</span>
                      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#f2efe9]">
                        {meta.code}
                      </span>
                    </div>

                    <span className="border border-white/20 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#f2efe9]/80 group-hover:border-white/40 group-hover:text-[#f2efe9] transition-colors">
                      {tier}
                    </span>
                  </div>

                  {/* Middle: Title + blunt scope line */}
                  <div className="my-8">
                    <h3 className="display text-2xl sm:text-[1.75rem] text-[#f2efe9] leading-[1.1] group-hover:text-white transition-colors">
                      {cert.title}
                    </h3>
                    <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#8f8c99]">
                      {meta.focus}
                    </p>
                  </div>

                  {/* Bottom: Issuer + Verify link */}
                  <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/60 truncate">
                      {cert.issuer}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white/50 group-hover:text-[#f2efe9] shrink-0 transition-colors">
                      Verify
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </a>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}
