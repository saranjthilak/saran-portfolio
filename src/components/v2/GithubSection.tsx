"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowUpRight, Github } from "lucide-react";
import FadeIn from "./FadeIn";
import type { GitHubStats, ContributionDay } from "@/lib/github-stats";

const ActivityCalendar = dynamic(
  async () => {
    const mod = await import("react-activity-calendar");
    return mod.ActivityCalendar;
  },
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-36 rounded-2xl bg-white/[0.03] animate-pulse" />
    ),
  }
);

const GITHUB_USERNAME = "saranjthilak";

export default function GithubSection({
  initialData,
}: {
  initialData?: { stats: GitHubStats; contributions: ContributionDay[] } | null;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const statsLoaded = Boolean(initialData);
  const metrics = [
    {
      label: "Contributions",
      value: statsLoaded ? initialData!.stats.totalContributions.toLocaleString() : "—",
    },
    {
      label: "Longest Streak",
      value: statsLoaded ? `${initialData!.stats.longestStreak}d` : "—",
    },
    {
      label: "Current Streak",
      value: statsLoaded ? `${initialData!.stats.currentStreak}d` : "—",
    },
    {
      label: "Active Days",
      value: statsLoaded ? initialData!.stats.activeDays.toLocaleString() : "—",
    },
  ];

  return (
    <section
      id="github"
      aria-labelledby="github-heading"
      className="relative bg-[#060608] py-28 sm:py-40"
    >
      <div className="shell">
        {/* Section Header */}
        <div className="hairline" />
        <div className="grid grid-cols-12 gap-6 py-8">
          <div className="col-span-12 lg:col-span-3">
            <FadeIn delay={0} y={16}>
              <span className="eyebrow">06 / GitHub</span>
            </FadeIn>
          </div>
          <div className="col-span-12 lg:col-span-9">
            <FadeIn delay={0.08} y={24}>
              <h2
                id="github-heading"
                className="display text-[clamp(2.6rem,6.2vw,6rem)] text-[#f2efe9]"
              >
                Shipping,{" "}
                <em className="grad-text italic">consistently.</em>
              </h2>
            </FadeIn>
          </div>
        </div>
        <div className="hairline" />

        {/* Metrics Row + Profile Link */}
        <FadeIn delay={0.12} y={20}>
          <div className="mt-14 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1">
              {metrics.map((m) => (
                <div key={m.label} className="panel p-5 sm:p-6">
                  <div className="display text-4xl sm:text-5xl text-[#f2efe9]">
                    {m.value}
                  </div>
                  <div className="eyebrow mt-2">{m.label}</div>
                </div>
              ))}
            </div>

            <a
              href={`https://github.com/${GITHUB_USERNAME}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost shrink-0 self-start lg:self-center"
            >
              <Github className="w-4 h-4" />
              @{GITHUB_USERNAME}
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </FadeIn>

        {/* Contribution Heatmap Container */}
        <FadeIn delay={0.18} y={24}>
          <div className="panel mt-6 p-6 sm:p-10">
            <div className="overflow-x-auto pb-2 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.18)_transparent] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/15">
              {!statsLoaded ? (
                <div className="py-12 text-center eyebrow">
                  GitHub contribution data unavailable
                </div>
              ) : mounted && initialData ? (
                <ActivityCalendar
                  data={initialData.contributions}
                  colorScheme="dark"
                  theme={{
                    dark: ["#181720", "#4a3b8c", "#8f7bff", "#ff5c9a", "#ffb25c"],
                  }}
                  blockSize={13}
                  blockMargin={4}
                  fontSize={12}
                  showWeekdayLabels={false}
                  labels={{
                    totalCount: "{{count}} contributions in the last year",
                  }}
                />
              ) : null}
            </div>

            <div className="mt-6 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <span className="eyebrow">
                Last 365 days — live from the GitHub API
              </span>
              <span className="eyebrow text-[#f2efe9]/60">
                @{GITHUB_USERNAME}
              </span>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
