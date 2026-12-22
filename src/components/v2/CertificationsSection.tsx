"use client";

import styles from "./CertificationsSection.module.css";
import type { CSSProperties } from "react";
import { ArrowUpRight, Cloud, Sparkles, BrainCircuit, Workflow, Boxes, Database, type LucideIcon } from "lucide-react";
import { certifications } from "@/data/portfolio";
import FadeIn from "./FadeIn";
import SectionMark from "./SectionMark";
import EditorialHeading from "./EditorialHeading";

interface CertMeta {
  icon: LucideIcon;
  twist: number;
  url: string;
  accent: string;
}

const CERT_META: Record<string, CertMeta> = {
  "AWS Certified Solutions Architect": {
    icon: Cloud,
    twist: 3,
    url: "https://aws.amazon.com/certification/certified-solutions-architect-associate/",
    accent: "#ffb34f",
  },
  "OCI 2025 Certified Generative AI Professional": {
    icon: Sparkles,
    twist: 6,
    url: "https://education.oracle.com/",
    accent: "#ff609c",
  },
  "OCI 2025 Certified AI Foundations Associate": {
    icon: BrainCircuit,
    twist: 4,
    url: "https://education.oracle.com/",
    accent: "#52deff",
  },
  "LangChain Application Development": {
    icon: Workflow,
    twist: -3,
    url: "https://www.deeplearning.ai/",
    accent: "#4df5bd",
  },
  "Terraform Basics": {
    icon: Boxes,
    twist: -5,
    url: "https://developer.hashicorp.com/certifications",
    accent: "#bb90ff",
  },
  "SQL for Data Science": {
    icon: Database,
    twist: 2,
    url: "https://www.coursera.org/uc-davis",
    accent: "#779fff",
  },
};

export default function CertificationsSection() {
  return (
    <section
      id="certifications"
      aria-labelledby="certifications-heading"
      className="relative py-20 sm:py-28"
    >
      <div className="shell">
        {/* Section Header */}
        <div className="hairline" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 py-8">
          <div className="lg:col-span-3 min-w-0">
            <FadeIn delay={0} y={16}>
              <SectionMark number={7} title="Certifications" />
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

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {certifications.map((cert, idx) => {
            const { icon: Icon, url, accent, twist } = CERT_META[cert.title];
            return (
              <FadeIn key={cert.title} delay={0.07 * idx} y={22}>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.card}
                  style={{ "--accent": accent } as CSSProperties}
                >
                  <svg aria-hidden="true" viewBox="-90 -90 180 180" className={styles.mesh}>
                    {Array.from({ length: 32 }, (_, i) => (
                      <rect
                        key={i}
                        x="-55" y="-28" width="110" height="56"
                        rx={idx % 2 ? 28 : 10}
                        transform={`rotate(${i * twist}) translate(0 ${i - 16})`}
                      />
                    ))}
                  </svg>
                  <div className="relative flex items-center gap-3">
                    <span className={styles.icon}><Icon size={24} strokeWidth={1.6} /></span>
                    <span className="font-mono text-[10px] font-medium uppercase tracking-[0.15em]">
                      {cert.level ?? "Certificate"}
                    </span>
                  </div>
                  <h3 className="relative my-7 text-balance text-[1.4rem] font-medium leading-tight tracking-tight text-white">
                    {cert.title}
                  </h3>
                  <div className="relative mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <span className="text-sm text-white/75">{cert.issuer}</span>
                    <ArrowUpRight aria-hidden="true" size={19} className="shrink-0" />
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
