"use client";

import { BriefcaseBusiness, GraduationCap } from "lucide-react";
import { experience } from "@/data/portfolio";
import FadeIn from "./FadeIn";
import EditorialHeading from "./EditorialHeading";
import styles from "./ExperienceSection.module.css";

function Connector() {
  return (
    <svg className={styles.connector} aria-hidden="true" viewBox="0 0 80 320" preserveAspectRatio="none" fill="none" stroke="currentColor">
      <path d="M40 0 C-22 123 102 197 40 320" strokeWidth="1.8" />
      <path d="M40 0 C89 123 -9 197 40 320" opacity=".44" />
      <path d="M23 103 Q17 86 5 86 Q8 97 21 95 M57 217 Q64 202 75 202 Q71 214 59 212" fill="currentColor" fillOpacity=".35" />
    </svg>
  );
}

export default function ExperienceSection() {
  return (
    <section id="experience" aria-labelledby="experience-heading" className="relative py-24 sm:py-32">
      <div className="shell">
        <div className="hairline" />
        <div className="pt-9 pb-14 sm:pb-20">
          <span className="eyebrow">04 / Experience</span>
          <div className="mt-6">
            <EditorialHeading id="experience-heading" lead="My career" accent="in engineering." className="text-[clamp(3.2rem,7vw,7rem)]" />
          </div>
          <p className="mt-5 max-w-xl leading-relaxed text-white/70">
            I started out keeping telecom networks online. Today I bring that same focus on reliability to data pipelines and AI systems.
          </p>
        </div>
        <ol className={styles.timeline}>
          {experience.map((item, i) => {
            const Icon = item.type === "education" ? GraduationCap : BriefcaseBusiness;
            return (
              <li key={item.period} className={styles.entry}>
                {i < experience.length - 1 && <Connector />}
                <span className={styles.marker} aria-hidden="true"><Icon size={18} /></span>
                <FadeIn className={styles.slot} y={18} x={i % 2 ? 16 : -16}>
                  <article className={styles.card}>
                    <span className={styles.number} aria-hidden="true">{String(i+1).padStart(2,"0")}</span>
                    <div className={styles.meta}>
                      <span>{item.focus}</span>
                      <span>{item.period}</span>
                    </div>
                    <h3 className="display mt-6 text-[clamp(1.8rem,2.6vw,2.5rem)] leading-[1.08]">{item.role}</h3>
                    <p className="mt-2 font-mono text-xs uppercase tracking-widest text-white/70">{item.company}</p>
                    <p className="mt-4 text-[15px] leading-relaxed text-white/75">{item.description}</p>
                    <ul className={styles.tags}>
                      {item.skills.map(skill => <li key={skill}>{skill}</li>)}
                    </ul>
                  </article>
                </FadeIn>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
