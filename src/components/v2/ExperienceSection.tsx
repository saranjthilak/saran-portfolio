"use client";

import { experience } from "@/data/portfolio";
import FadeIn from "./FadeIn";

const ExperienceSection = () => {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative bg-[#060608] py-28 sm:py-40"
    >
      <div className="shell">
        {/* Section Header */}
        <div className="hairline" />
        <div className="grid grid-cols-12 gap-6 py-8">
          <div className="col-span-12 lg:col-span-3">
            <FadeIn delay={0} y={16}>
              <span className="eyebrow">04 / Experience</span>
            </FadeIn>
          </div>
          <div className="col-span-12 lg:col-span-9">
            <FadeIn delay={0.08} y={24}>
              <h2
                id="experience-heading"
                className="display text-[clamp(2.6rem,6.2vw,6rem)] text-[#f2efe9]"
              >
                A decade of
                <br />
                <em className="grad-text italic">keeping systems alive.</em>
              </h2>
            </FadeIn>
          </div>
        </div>
        <div className="hairline" />

        {/* Vertical Experience Rows */}
        <div className="mt-14 border-t border-white/10">
          {experience.map((item, i) => {
            const isEdu = "type" in item && item.type === "education";
            return (
              <FadeIn key={`${item.company}-${item.period}`} delay={0.05 * i} y={18}>
                <div className="group relative grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 py-9 sm:py-11 px-3 sm:px-5 border-b border-white/10 transition-colors duration-300 hover:bg-white/[0.025]">
                  {/* Left vertical gradient indicator bar on hover */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 top-0 bottom-0 w-[2px] origin-top scale-y-0 group-hover:scale-y-100 transition-transform duration-500"
                    style={{
                      background:
                        "linear-gradient(180deg, #8f7bff 0%, #ff5c9a 52%, #ffb25c 100%)",
                    }}
                  />

                  {/* Col 1: Period */}
                  <div className="lg:col-span-3 flex items-start">
                    <span className="eyebrow text-[#f2efe9]/70">{item.period}</span>
                  </div>

                  {/* Col 2: Company & Role */}
                  <div className="lg:col-span-4 transition-transform duration-300 group-hover:translate-x-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="display text-3xl sm:text-4xl text-[#f2efe9]">
                        {item.company}
                      </h3>
                      {isEdu && (
                        <span className="chip">Education</span>
                      )}
                    </div>
                    <p className="mt-1.5 font-[family-name:var(--font-instrument-serif)] italic text-lg sm:text-xl text-[#8f8c99]">
                      {item.role}
                    </p>
                  </div>

                  {/* Col 3: Description */}
                  <div className="lg:col-span-5 flex items-start">
                    <p className="text-sm sm:text-base leading-relaxed text-[#8f8c99]">
                      {item.description}
                    </p>
                  </div>
                </div>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ExperienceSection;
