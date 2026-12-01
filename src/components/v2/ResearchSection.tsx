"use client";

import { publications } from "@/data/portfolio";
import FadeIn from "./FadeIn";
import { ArrowUpRight } from "lucide-react";

export default function ResearchSection() {
  return (
    <section
      id="research"
      aria-labelledby="research-heading"
      className="relative bg-[#060608] py-28 sm:py-40"
    >
      <div className="shell">
        {/* Section Header */}
        <div className="hairline" />
        <div className="grid grid-cols-12 gap-6 py-8">
          <div className="col-span-12 lg:col-span-3">
            <FadeIn delay={0} y={16}>
              <span className="eyebrow">08 / Research</span>
            </FadeIn>
          </div>
          <div className="col-span-12 lg:col-span-9">
            <FadeIn delay={0.08} y={24}>
              <h2
                id="research-heading"
                className="display text-[clamp(2.6rem,6.2vw,6rem)] text-[#f2efe9]"
              >
                Published in{" "}
                <em className="grad-text italic">IEEE.</em>
              </h2>
            </FadeIn>
          </div>
        </div>
        <div className="hairline" />

        {/* Full-Width Interactive List Rows */}
        <div className="mt-14 border-t border-white/10">
          {publications.map((pub, idx) => (
            <FadeIn key={pub.title} delay={0.06 * idx} y={18}>
              <a
                href={pub.link}
                target="_blank"
                rel="noopener noreferrer"
                className="group grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 py-9 sm:py-11 px-3 sm:px-5 border-b border-white/10 items-start transition-colors hover:bg-white/[0.025]"
              >
                {/* Date Eyebrow */}
                <div className="lg:col-span-2 pt-1">
                  <span className="eyebrow">
                    {pub.journal} — {pub.date}
                  </span>
                </div>

                {/* Paper Title */}
                <div className="lg:col-span-5">
                  <h3 className="display text-2xl sm:text-3xl lg:text-[2.1rem] text-[#f2efe9] leading-[1.12] transition-transform duration-300 group-hover:translate-x-1.5">
                    {pub.title}
                  </h3>
                </div>

                {/* Abstract */}
                <div className="lg:col-span-4">
                  <p className="text-sm leading-relaxed text-[#8f8c99]">
                    {pub.description}
                  </p>
                </div>

                {/* Circular Arrow Button */}
                <div className="lg:col-span-1 flex lg:justify-end">
                  <span className="w-11 h-11 shrink-0 rounded-full border border-white/15 flex items-center justify-center text-[#f2efe9] transition-all duration-300 group-hover:bg-[#f2efe9] group-hover:text-[#060608] group-hover:rotate-45">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
              </a>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
