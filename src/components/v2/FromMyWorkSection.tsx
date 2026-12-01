"use client";

import { useRef, useState } from "react";
import { fromMyWork } from "@/data/portfolio";
import FadeIn from "./FadeIn";

function parseContextAndBody(text: string): { context: string; body: string } {
  const colonIdx = text.indexOf(":");
  if (colonIdx !== -1) {
    return {
      context: text.slice(0, colonIdx).trim(),
      body: text.slice(colonIdx + 1).trim(),
    };
  }
  return { context: "IN PRODUCTION", body: text };
}

const FromMyWorkSection = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0.16);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max <= 0) return;
    setScrollProgress(Math.max(0.16, Math.min(1, el.scrollLeft / max)));
  };

  return (
    <section
      id="achievements"
      aria-labelledby="from-my-work-heading"
      className="relative bg-[#060608] py-28 sm:py-40 overflow-hidden"
    >
      <div className="shell">
        {/* Section Header */}
        <div className="hairline" />
        <div className="grid grid-cols-12 gap-6 py-8">
          <div className="col-span-12 lg:col-span-3">
            <FadeIn delay={0} y={16}>
              <span className="eyebrow">05 / From my work</span>
            </FadeIn>
          </div>
          <div className="col-span-12 lg:col-span-9">
            <FadeIn delay={0.08} y={24}>
              <h2
                id="from-my-work-heading"
                className="display text-[clamp(2.6rem,6.2vw,6rem)] text-[#f2efe9]"
              >
                Proof,{" "}
                <em className="grad-text italic">in practice.</em>
              </h2>
            </FadeIn>
          </div>
        </div>
        <div className="hairline" />

        {/* Horizontal Scroll / Snap Carousel */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="mt-14 flex gap-5 overflow-x-auto pb-6 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {fromMyWork.map((item) => {
            const { context, body } = parseContextAndBody(item.text);
            return (
              <article
                key={item.id}
                className="panel snap-start shrink-0 w-[85vw] sm:w-[420px] min-h-[280px] p-7 sm:p-9 flex flex-col justify-between transition-colors hover:border-white/25"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="display grad-text italic text-5xl sm:text-6xl leading-none">
                    {item.id}
                  </span>
                  <span className="eyebrow text-right max-w-[60%] leading-relaxed">
                    {context}
                  </span>
                </div>

                <p className="mt-10 font-[family-name:var(--font-instrument-serif)] text-2xl sm:text-[1.75rem] leading-[1.28] text-[#f2efe9]">
                  {body}
                </p>
              </article>
            );
          })}
        </div>

        {/* Horizontal Progress Track Bar */}
        <div className="mt-4 h-[2px] w-full bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-150"
            style={{
              width: `${Math.round(scrollProgress * 100)}%`,
              background: "var(--grad)",
            }}
          />
        </div>
      </div>
    </section>
  );
};

export default FromMyWorkSection;
