"use client";

import { Download } from "lucide-react";
import FadeIn from "./FadeIn";
import SectionMark from "./SectionMark";
import EditorialHeading from "./EditorialHeading";

const STATS = [
  { value: "9", hasPlus: true, label: "Years in IT" },
  { value: "3", hasPlus: true, label: "Years in AI/ML" },
  { value: "2", hasPlus: false, label: "IEEE Papers" },
  { value: "5", hasPlus: true, label: "Certifications" },
];

const AboutSection = () => {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative py-20 sm:py-28"
    >
      <div className="shell">
        {/* Section Header */}
        <div className="hairline" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 py-8">
          <div className="lg:col-span-3 min-w-0">
            <FadeIn delay={0} y={16}>
              <SectionMark number={1} title="About" />
            </FadeIn>
          </div>
          <div className="lg:col-span-9 min-w-0">
            <EditorialHeading
              id="about-heading"
              lead="Infrastructure discipline,"
              accent="applied to AI."
            />
          </div>
        </div>
        <div className="hairline" />

        {/* Main 12-Col Content */}
        <div className="mt-16 sm:mt-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left: Portrait Card */}
          <div className="lg:col-span-4 min-w-0">
            <FadeIn delay={0.12} y={24}>
              <div className="group relative aspect-[4/5] rounded-[28px] border border-white/10 overflow-hidden bg-[#0b0b10]">
                <img
                  src="/images/profile.png"
                  alt="Saran Jaya Thilak"
                  width={1128}
                  height={1504}
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 scale-[1.01] group-hover:scale-105"
                />
                {/* Duotone gradient overlay — fades to full color on hover */}
                <div
                  className="absolute inset-0 mix-blend-color opacity-60 group-hover:opacity-0 transition-opacity duration-700 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(160deg, #6b4dff 0%, #ff5c9a 52%, #ffb25c 100%)",
                  }}
                />
                {/* Bottom vignette */}
                <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#060608] via-[#060608]/60 to-transparent pointer-events-none" />
                <div className="absolute bottom-6 left-6 right-6 z-10">
                  <p className="font-[family-name:var(--font-instrument-serif)] text-2xl text-[#f2efe9] leading-tight">
                    Saran Jaya Thilak
                  </p>
                  <p className="eyebrow mt-1.5">Berlin, Germany</p>
                </div>
              </div>
            </FadeIn>
          </div>

          {/* Right: Editorial Narrative */}
          <div className="lg:col-span-8 min-w-0">
            <FadeIn delay={0.16} y={24}>
              <p
                className="font-[family-name:var(--font-instrument-serif)] text-[#f2efe9] leading-[1.35] tracking-[-0.015em]"
                style={{ fontSize: "clamp(1.5rem, 2.7vw, 2.4rem)" }}
              >
                I spent seven years keeping mission-critical infrastructure alive
                — first at <span className="grad-text italic">Nokia</span>, then
                at <span className="grad-text italic">Huawei</span> — managing
                telecom and cloud systems at 99.9%+ uptime, 24×7, with no
                tolerance for failure. That decade of operational discipline
                shaped how I think about reliability, observability, and what
                &ldquo;production-ready&rdquo; actually means.
              </p>
            </FadeIn>

            <FadeIn delay={0.22} y={20}>
              <p className="mt-8 text-base sm:text-lg leading-relaxed text-[#8f8c99] max-w-3xl">
                Now, with an M.Sc. in Data Science and hands-on work at{" "}
                <strong className="font-medium text-[#f2efe9]">Tesla</strong>{" "}
                building RAG chatbots and Airflow pipelines, I bring that same
                infrastructure mindset to AI engineering. I build GenAI and data
                systems the way I once ran networks — with the assumption that
                they have to hold up under real load, not just in a notebook.
              </p>
            </FadeIn>

            {/* 4-Column Stat Grid */}
            <FadeIn delay={0.28} y={20}>
              <div className="mt-12 border-t border-white/10 pt-10 grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-8">
                {STATS.map((stat) => (
                  <div key={stat.label} className="min-w-0">
                    <div className="display text-5xl sm:text-7xl lg:text-8xl text-[#f2efe9]">
                      {stat.value}
                      {stat.hasPlus && (
                        <span className="grad-text italic">+</span>
                      )}
                    </div>
                    <div className="eyebrow mt-3 break-words">{stat.label}</div>
                  </div>
                ))}
              </div>
            </FadeIn>

            {/* Resume Download */}
            <FadeIn delay={0.34} y={16}>
              <div className="mt-10">
                <a
                  href="/Saran-Jaya-Thilak-Resume.pdf"
                  download="Saran-Jaya-Thilak-Resume.pdf"
                  className="btn-ghost"
                >
                  <Download className="w-4 h-4" />
                  Download resume
                </a>
              </div>
            </FadeIn>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
