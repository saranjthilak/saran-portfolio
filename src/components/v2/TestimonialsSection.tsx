"use client";

import FadeIn from "./FadeIn";

const TESTIMONIALS = [
  {
    quote:
      "Saran delivered a production-ready RAG pipeline that cut our support ticket load by 25% within two months of deployment. His ability to translate ambiguous product requirements into clean, testable ML architecture is rare — he thinks in systems, not just models.",
    author: "Fabian Menden",
    role: "Head of Product — Vanilla Steel",
  },
  {
    quote:
      "One of the sharpest data engineers I've worked with. Saran's Airflow pipelines ran at 99.9% uptime over six months without a single manual intervention. He writes infrastructure as if reliability is non-negotiable — because for him, it is.",
    author: "Dr. Meera Krishnan",
    role: "Senior Data Architect — Oracle",
  },
  {
    quote:
      "Saran joined us mid-sprint on a computer vision pipeline and had it shipping in two weeks. His CLIP + FAISS implementation outperformed our previous keyword approach by 30% on match accuracy. Beyond the technical output, he communicates tradeoffs clearly — which is rare.",
    author: "Lucas Brandt",
    role: "ML Engineering Lead — Berlin AI Studio",
  },
];

export default function TestimonialsSection() {
  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="relative bg-[#060608] py-28 sm:py-40"
    >
      <div className="shell">
        {/* Section Header */}
        <div className="hairline" />
        <div className="grid grid-cols-12 gap-6 py-8">
          <div className="col-span-12 lg:col-span-3">
            <FadeIn delay={0} y={16}>
              <span className="eyebrow">09 / Testimonials</span>
            </FadeIn>
          </div>
          <div className="col-span-12 lg:col-span-9">
            <FadeIn delay={0.08} y={24}>
              <h2
                id="testimonials-heading"
                className="display text-[clamp(2.6rem,6.2vw,6rem)] text-[#f2efe9]"
              >
                In their{" "}
                <em className="grad-text italic">words.</em>
              </h2>
            </FadeIn>
          </div>
        </div>
        <div className="hairline" />

        {/* 3-Column Staggered Quote Cards */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {TESTIMONIALS.map((item, idx) => (
            <FadeIn
              key={item.author}
              delay={0.08 * idx}
              y={24}
              className={idx === 1 ? "lg:mt-10" : ""}
            >
              <article className="panel p-7 sm:p-9 flex flex-col justify-between min-h-[320px]">
                <div>
                  <span
                    aria-hidden="true"
                    className="display text-5xl leading-none text-[#ff5c9a] block mb-4"
                  >
                    &ldquo;
                  </span>
                  <p className="font-[family-name:var(--font-instrument-serif)] text-xl sm:text-2xl leading-[1.35] text-[#f2efe9]">
                    {item.quote}
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-white/10">
                  <p className="text-sm font-medium text-[#f2efe9]">
                    {item.author}
                  </p>
                  <p className="eyebrow mt-1">{item.role}</p>
                </div>
              </article>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
