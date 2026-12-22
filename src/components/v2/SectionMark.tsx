"use client";

import { useEffect, useRef } from "react";

// Project a family of torus knots into the small space beside each heading.
export default function SectionMark({ number, title }: { number: number; title: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const [p, q] = [[2, 3], [1, 4], [3, 4], [2, 5], [1, 3], [3, 5]][number % 6];
    const paths = Array.from({ length: 13 }, (_, strand) =>
      Array.from({ length: 241 }, (_, i) => {
        const t = i * Math.PI / 120;
        const angle = strand * 2 * Math.PI / 13;
        const r = 34 + 14 * Math.cos(q * t) + 6 * Math.cos(angle);
        return [r * Math.cos(p * t), r * Math.sin(p * t), 18 * Math.sin(q * t) + 6 * Math.sin(angle)];
      }),
    );
    const style = getComputedStyle(canvas);
    const color = ctx.createLinearGradient(-45, -45, 45, 45);
    color.addColorStop(0, style.color);
    color.addColorStop(.54, style.getPropertyValue("--prism-mid").trim());
    color.addColorStop(1, style.getPropertyValue("--prism-end").trim());
    let frame = 0;
    let visible = false;
    let last = -Infinity;
    const draw = (now: number) => {
      if (!visible || document.hidden) return;
      if (!motion.matches) frame = requestAnimationFrame(draw);
      if (now - last < 40) return;
      last = now;
      const t = motion.matches ? 0 : now * .00035;
      const tilt = .55 + .42 * Math.sin(t);
      ctx.setTransform(2, 0, 0, 2, 120, 120);
      ctx.clearRect(-60, -60, 120, 120);
      ctx.rotate(t * .46);
      ctx.strokeStyle = color;
      ctx.lineWidth = .85;
      ctx.globalAlpha = .68;
      for (const path of paths) {
        ctx.beginPath();
        for (const [x, y, z] of path) {
          ctx.lineTo(x, y * Math.cos(tilt) - z * Math.sin(tilt));
        }
        ctx.stroke();
      }
    };
    const refresh = () => {
      cancelAnimationFrame(frame);
      last = -Infinity;
      draw(performance.now());
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    observer.observe(canvas);
    motion.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [number]);

  return (
    <div className="section-mark">
      <span className="eyebrow">{String(number).padStart(2, "0")} / {title}</span>
      <canvas ref={ref} aria-hidden="true" width="240" height="240" />
    </div>
  );
}
