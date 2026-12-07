"use client";

import { certifications } from "@/data/portfolio";
import FadeIn from "./FadeIn";
import EditorialHeading from "./EditorialHeading";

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
        <div className="grid grid-cols-12 gap-6 py-8">
          <div className="col-span-12 lg:col-span-3">
            <FadeIn delay={0} y={16}>
              <span className="eyebrow">07 / Certifications</span>
            </FadeIn>
          </div>
          <div className="col-span-12 lg:col-span-9">
            <EditorialHeading
              id="certifications-heading"
              lead="Credentials,"
              accent="earned."
              breakLine={false}
            />
          </div>
        </div>
        <div className="hairline" />

        {/* Seamless 3-Column × 2-Row Hairline Grid */}
        <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-white/10">
          {certifications.map((cert, idx) => (
            <FadeIn key={cert.title} delay={0.05 * idx} y={16}>
              <div className="h-full min-h-[210px] p-7 sm:p-9 border-r border-b border-white/10 flex flex-col justify-between transition-colors hover:bg-white/[0.02]">
                <div className="flex items-center justify-between gap-3">
                  <span className="eyebrow">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  {cert.level && <span className="chip">{cert.level}</span>}
                </div>

                <div className="mt-10">
                  <h3 className="display text-2xl sm:text-3xl text-[#f2efe9] leading-[1.12]">
                    {cert.title}
                  </h3>
                  <p className="eyebrow mt-4">{cert.issuer}</p>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
