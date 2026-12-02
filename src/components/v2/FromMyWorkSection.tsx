"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { fromMyWork } from "@/data/portfolio";
import FadeIn from "./FadeIn";

const EASE = [0.16, 1, 0.3, 1] as const;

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
  const prefersReducedMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollXProgress } = useScroll({ container: scrollRef });
  const smoothProgress = useSpring(scrollXProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const scrollToCard = (index: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const clamped = (index + fromMyWork.length) % fromMyWork.length;
    const card = el.children[clamped] as HTMLElement | undefined;
    if (card) {
      el.scrollTo({
        left: card.offsetLeft - el.offsetLeft,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
      setActiveIndex(clamped);
    }
  };

  // Sync active index on manual scroll
  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const children = Array.from(el.children) as HTMLElement[];
    let closestIdx = 0;
    let closestDist = Infinity;
    children.forEach((child, idx) => {
      const dist = Math.abs(child.offsetLeft - el.offsetLeft - el.scrollLeft);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = idx;
      }
    });
    setActiveIndex(closestIdx);
  };

  // Gentle auto-advance every 4s unless hovered, paused, or reduced-motion
  useEffect(() => {
    if (prefersReducedMotion || isPaused || isHovered) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % fromMyWork.length;
        const el = scrollRef.current;
        const card = el?.children[next] as HTMLElement | undefined;
        if (el && card) {
          el.scrollTo({
            left: card.offsetLeft - el.offsetLeft,
            behavior: "smooth",
          });
        }
        return next;
      });
    }, 4000);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isPaused, isHovered]);

  return (
    <section
      id="achievements"
      aria-labelledby="from-my-work-heading"
      className="relative bg-[#060608] py-28 sm:py-40 overflow-hidden"
    >
      <div className="shell">
        {/* Section Header */}
        <div className="hairline" />
        <div className="grid grid-cols-12 gap-6 py-8 items-end">
          <div className="col-span-12 lg:col-span-3">
            <FadeIn delay={0} y={16}>
              <span className="eyebrow">05 / From my work</span>
            </FadeIn>
          </div>
          <div className="col-span-12 lg:col-span-6">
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

          {/* Carousel Controls */}
          <div className="col-span-12 lg:col-span-3 flex items-center lg:justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? "Play carousel" : "Pause carousel"}
              className="w-10 h-10 rounded-full border border-white/15 bg-white/[0.03] flex items-center justify-center text-[#f2efe9]/70 hover:text-[#f2efe9] hover:border-white/40 transition-colors"
            >
              {isPaused ? (
                <Play className="w-3.5 h-3.5" />
              ) : (
                <Pause className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => scrollToCard(activeIndex - 1)}
              aria-label="Previous proof card"
              className="w-10 h-10 rounded-full border border-white/15 bg-white/[0.03] flex items-center justify-center text-[#f2efe9] hover:bg-[#f2efe9] hover:text-[#060608] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollToCard(activeIndex + 1)}
              aria-label="Next proof card"
              className="w-10 h-10 rounded-full border border-white/15 bg-white/[0.03] flex items-center justify-center text-[#f2efe9] hover:bg-[#f2efe9] hover:text-[#060608] transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="hairline" />

        {/* Horizontal Scroll / Snap Carousel */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onTouchStart={() => setIsHovered(true)}
          onTouchEnd={() => setIsHovered(false)}
          className="mt-14 flex gap-5 overflow-x-auto pb-6 pt-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {fromMyWork.map((item, idx) => {
            const { context, body } = parseContextAndBody(item.text);
            const isActive = activeIndex === idx;
            return (
              <motion.article
                key={item.id}
                onClick={() => scrollToCard(idx)}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 28, filter: "blur(6px)" }
                }
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.7,
                  delay: prefersReducedMotion ? 0 : idx * 0.08,
                  ease: EASE,
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -6 }}
                className={`panel group relative snap-start shrink-0 w-[85vw] sm:w-[420px] min-h-[280px] p-7 sm:p-9 flex flex-col justify-between cursor-pointer overflow-hidden transition-colors duration-300 ${
                  isActive
                    ? "border-white/25"
                    : "border-white/10 hover:border-white/25"
                }`}
              >
                {/* Top iridescent hover/active accent line */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] transition-opacity duration-500 ${
                    isActive
                      ? "opacity-90"
                      : "opacity-0 group-hover:opacity-70"
                  }`}
                  style={{ background: "var(--grad)" }}
                />

                <div className="flex items-start justify-between gap-4">
                  <span className="display grad-text italic text-5xl sm:text-6xl leading-none transition-transform duration-300 group-hover:scale-105 origin-left">
                    {item.id}
                  </span>
                  <span className="eyebrow text-right max-w-[60%] leading-relaxed">
                    {context}
                  </span>
                </div>

                <p className="mt-10 font-[family-name:var(--font-instrument-serif)] text-2xl sm:text-[1.75rem] leading-[1.28] text-[#f2efe9]">
                  {body}
                </p>
              </motion.article>
            );
          })}
        </div>

        {/* Spring-Animated Horizontal Progress Track Bar */}
        <div className="mt-4 flex items-center gap-4">
          <div className="relative h-[2px] flex-1 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="absolute inset-y-0 left-0 right-0 origin-left rounded-full"
              style={{
                scaleX: smoothProgress,
                background: "var(--grad)",
              }}
            />
          </div>
          <span className="eyebrow tabular-nums shrink-0">
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(fromMyWork.length).padStart(2, "0")}
          </span>
        </div>
      </div>
    </section>
  );
};

export default FromMyWorkSection;
