"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { fromMyWork } from "@/data/portfolio";
import EditorialHeading from "./EditorialHeading";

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
  const runwayRef = useRef<HTMLDivElement>(null);
  const mobileScrollRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(false);
  const [maxShift, setMaxShift] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");

    const measure = () => {
      const desktop = mq.matches;
      setIsDesktop(desktop);
      if (desktop && trackRef.current) {
        const trackWidth = Math.max(
          trackRef.current.scrollWidth,
          trackRef.current.getBoundingClientRect().width
        );
        const shift = Math.max(0, Math.round(trackWidth - window.innerWidth));
        setMaxShift(shift);
      } else {
        setMaxShift(0);
      }
    };

    measure();
    const ro =
      typeof ResizeObserver !== "undefined" && trackRef.current
        ? new ResizeObserver(measure)
        : null;
    if (ro && trackRef.current) {
      ro.observe(trackRef.current);
    }
    document.fonts?.ready?.then(measure);

    window.addEventListener("resize", measure);
    mq.addEventListener("change", measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
      mq.removeEventListener("change", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start start", "end end"],
  });

  // Reach full horizontal shift slightly before the runway unpins so the final slide stays comfortably visible
  const rawX = useTransform(scrollYProgress, [0, 0.94], [0, -maxShift], {
    clamp: true,
  });
  const smoothX = useSpring(rawX, {
    stiffness: 220,
    damping: 32,
    mass: 0.4,
  });

  const trackX = prefersReducedMotion ? rawX : smoothX;

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (!isDesktop) return;
    const progress = Math.min(1, Math.max(0, latest / 0.94));
    const idx = Math.min(
      fromMyWork.length - 1,
      Math.round(progress * (fromMyWork.length - 1))
    );
    setActiveIndex(idx);
  });

  const goToSlide = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(fromMyWork.length - 1, index));
      setActiveIndex(clamped);

      if (isDesktop && runwayRef.current && maxShift > 0) {
        const rect = runwayRef.current.getBoundingClientRect();
        const runwayTop = window.scrollY + rect.top;
        const targetProgress =
          (clamped / Math.max(1, fromMyWork.length - 1)) * 0.94;
        window.scrollTo({
          top: runwayTop + targetProgress * maxShift,
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      } else if (mobileScrollRef.current && trackRef.current) {
        const card = trackRef.current.children[clamped] as
          | HTMLElement
          | undefined;
        card?.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          inline: "center",
          block: "nearest",
        });
      }
    },
    [isDesktop, maxShift, prefersReducedMotion]
  );

  const handleMobileScroll = useCallback(() => {
    if (isDesktop || !mobileScrollRef.current || !trackRef.current) return;
    const container = mobileScrollRef.current;
    const maxScroll = container.scrollWidth - container.clientWidth;
    if (maxScroll <= 0) return;
    const ratio = container.scrollLeft / maxScroll;
    const idx = Math.min(
      fromMyWork.length - 1,
      Math.round(ratio * (fromMyWork.length - 1))
    );
    setActiveIndex(idx);
  }, [isDesktop]);

  return (
    <section
      id="achievements"
      aria-labelledby="from-my-work-heading"
      className="relative pt-28 sm:pt-40"
    >
      {/* Header */}
      <div className="shell">
        <header className="mb-14 sm:mb-20">
          <div className="hairline" />
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <p className="eyebrow lg:col-span-3">
              05 <span className="mx-3 text-white/20">/</span> From my work
            </p>
            <EditorialHeading
              id="from-my-work-heading"
              testId="from-my-work-heading"
              lead="Proof,"
              accent="in practice."
              breakLine={false}
              className="text-[clamp(2.6rem,6.2vw,6rem)] lg:col-span-9"
            />
          </div>
        </header>
      </div>

      {/* Horizontal Scroll Stage */}
      <div
        ref={runwayRef}
        style={
          isDesktop && maxShift > 0
            ? { height: `calc(${maxShift}px + 100vh)` }
            : undefined
        }
      >
        <div
          ref={mobileScrollRef}
          onScroll={handleMobileScroll}
          className={
            isDesktop
              ? "sticky top-0 flex h-screen flex-col justify-center overflow-hidden"
              : "overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          }
        >
          <motion.div
            ref={trackRef}
            style={isDesktop ? { x: trackX } : undefined}
            className="flex w-max snap-x snap-mandatory gap-5 px-5 sm:px-8 lg:snap-none lg:gap-8 lg:px-12"
          >
            {fromMyWork.map((item) => {
              const { context, body } = parseContextAndBody(item.text);
              return (
                <article
                  key={item.id}
                  data-testid={`work-statement-${item.id}`}
                  className="panel flex w-[82vw] shrink-0 snap-center flex-col justify-between p-7 sm:w-[60vw] sm:p-10 lg:h-[50vh] lg:w-[40vw]"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="display grad-text text-6xl italic sm:text-7xl">
                      {item.id}
                    </span>
                    <span className="eyebrow text-right">{context}</span>
                  </div>

                  <p className="display mt-12 text-3xl leading-[1.08] text-[#f2efe9] sm:text-4xl xl:text-5xl">
                    {body}
                  </p>
                </article>
              );
            })}
          </motion.div>

          {/* Desktop slide dots inside sticky viewport */}
          {isDesktop && (
            <div className="shell mt-8 flex items-center justify-center gap-2">
              {fromMyWork.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  aria-label={`Go to slide ${item.id}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    activeIndex === idx
                      ? "w-7 bg-[#f2efe9]"
                      : "w-1.5 bg-white/25 hover:bg-white/50"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile slide dots */}
      {!isDesktop && (
        <div className="shell mt-4 flex items-center justify-center gap-2">
          {fromMyWork.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => goToSlide(idx)}
              aria-label={`Go to slide ${item.id}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                activeIndex === idx
                  ? "w-6 bg-[#f2efe9]"
                  : "w-1.5 bg-white/25 hover:bg-white/50"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default FromMyWorkSection;
