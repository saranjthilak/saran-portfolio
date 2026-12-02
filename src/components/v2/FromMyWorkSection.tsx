"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { fromMyWork } from "@/data/portfolio";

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
  const runwayRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(false);
  const [maxShift, setMaxShift] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");

    const measure = () => {
      const desktop = mq.matches;
      setIsDesktop(desktop);
      if (desktop && trackRef.current) {
        const shift = Math.max(
          0,
          Math.round(trackRef.current.scrollWidth - window.innerWidth)
        );
        setMaxShift(shift);
      } else {
        setMaxShift(0);
      }
    };

    measure();
    window.addEventListener("resize", measure);
    mq.addEventListener("change", measure);
    return () => {
      window.removeEventListener("resize", measure);
      mq.removeEventListener("change", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start start", "end end"],
  });

  const rawX = useTransform(scrollYProgress, [0, 1], [0, -maxShift]);
  const smoothX = useSpring(rawX, {
    stiffness: 220,
    damping: 32,
    mass: 0.4,
  });

  const trackX = prefersReducedMotion ? rawX : smoothX;

  return (
    <section
      id="achievements"
      aria-labelledby="from-my-work-heading"
      className="relative bg-[#060608] pt-28 sm:pt-40"
    >
      {/* Header */}
      <div className="shell">
        <header className="mb-14 sm:mb-20">
          <div className="hairline" />
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <p className="eyebrow lg:col-span-3">
              05 <span className="mx-3 text-white/20">/</span> From my work
            </p>
            <h2
              id="from-my-work-heading"
              data-testid="from-my-work-heading"
              className="display text-[clamp(2.6rem,6.2vw,6rem)] text-[#f2efe9] lg:col-span-9"
            >
              <span className="inline-block overflow-hidden align-bottom">
                <motion.span
                  className="inline-block"
                  initial={prefersReducedMotion ? false : { y: "115%" }}
                  whileInView={{ y: "0%" }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.75, ease: EASE }}
                >
                  Proof,
                </motion.span>
              </span>{" "}
              <span className="inline-block overflow-hidden align-bottom">
                <motion.span
                  className="inline-block grad-text italic"
                  initial={prefersReducedMotion ? false : { y: "115%" }}
                  whileInView={{ y: "0%" }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.75, delay: 0.08, ease: EASE }}
                >
                  in practice.
                </motion.span>
              </span>
            </h2>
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
          className={
            isDesktop
              ? "sticky top-0 flex h-screen items-center overflow-hidden"
              : "overflow-x-auto pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          }
        >
          <motion.div
            ref={trackRef}
            style={isDesktop ? { x: trackX } : undefined}
            className="flex snap-x snap-mandatory gap-5 px-5 sm:px-8 lg:snap-none lg:gap-8 lg:px-12"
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
        </div>
      </div>
    </section>
  );
};

export default FromMyWorkSection;
