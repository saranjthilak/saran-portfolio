"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

const EASE = [0.16, 1, 0.3, 1] as const;

interface EditorialHeadingProps {
  id: string;
  /** Primary plain-text line or prefix */
  lead: ReactNode;
  /** Italic gradient-accented phrase */
  accent: ReactNode;
  /** Whether to put a line break between lead and accent (default true) */
  breakLine?: boolean;
  /** Optional className on the h2 */
  className?: string;
  /** Optional data-testid */
  testId?: string;
}

/**
 * Editorial section heading with masked, staggered line-up reveal
 * and reduced-motion fallback.
 */
export default function EditorialHeading({
  id,
  lead,
  accent,
  breakLine = true,
  className = "text-[clamp(2.6rem,6.2vw,6rem)]",
  testId,
}: EditorialHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const inView = useInView(headingRef, { once: true, amount: 0.15 });
  const prefersReducedMotion = useReducedMotion();
  const visible = prefersReducedMotion || inView;

  return (
    <h2
      ref={headingRef}
      id={id}
      data-testid={testId}
      className={`display text-[#f2efe9] ${className}`}
    >
      <span className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
        <motion.span
          className="inline-block"
          initial={prefersReducedMotion ? false : { y: "110%", opacity: 0 }}
          animate={visible ? { y: "0%", opacity: 1 } : { y: "110%", opacity: 0 }}
          transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.78, ease: EASE }}
        >
          {lead}
        </motion.span>
      </span>
      {breakLine ? <br /> : " "}
      <span className="inline-block overflow-hidden align-bottom pb-[0.1em] -mb-[0.1em]">
        <motion.em
          className="inline-block grad-text italic"
          initial={prefersReducedMotion ? false : { y: "110%", opacity: 0 }}
          animate={visible ? { y: "0%", opacity: 1 } : { y: "110%", opacity: 0 }}
          transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.82, delay: 0.11, ease: EASE }}
        >
          {accent}
        </motion.em>
      </span>
    </h2>
  );
}
