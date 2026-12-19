"use client";

import { useEffect, useRef } from "react";

import { inference } from "./modelPatterns";

const mix = (a: number, b: number, f: number) => a + (b - a) * f;

const smooth = (value: number) => {
  const f = Math.max(0, Math.min(1, value));
  return f * f * (3 - 2 * f);
};

export default function NeuralNexus() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const context = ctx;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0,
      h = 0,
      frame = 0,
      mx = 0,
      my = 0,
      dx = 0,
      dy = 0;
    let visible = false,
      last = -Infinity,
      elapsed = 0;
    const tau = Math.PI * 2;
    const colors = [
      "#41eeff",
      "#258aff",
      "#9662ff",
      "#ed44ff",
      "#ff798a",
      "#ffbb65",
    ];
    const stars = colors.map((color) => {
      const sprite = document.createElement("canvas");
      sprite.width = sprite.height = 64;
      const c = sprite.getContext("2d")!;
      const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "white");
      g.addColorStop(0.08, color);
      g.addColorStop(0.22, color + "80");
      g.addColorStop(1, color + "00");
      c.fillStyle = g;
      c.fillRect(0, 0, 64, 64);
      return sprite;
    });
    let seed = 953;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const points = Array.from({ length: 8400 }, (_, i) => ({
      r: rand(),
      z: rand() - 0.5,
      phase: rand() * tau,
      arm: i % 5,
      size: rand() ** 5,
      scatter: i % 6 === 0,
    }));
    const nodes = points.slice(0, 310);
    const positions = nodes.map(() => ({ x: 0, y: 0 }));

    // The page's direct sections supply the stops, including the technology marquee.
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("main > #top, main > section"),
    );
    const stops = sections.map((section, i) => {
      const first = section.id === "top";
      const last = section.id === "contact";
      return {
        top: section.offsetTop,
        left: first ? 0.78 : last ? 0.89 : i % 2 ? 0.14 : 0.86,
        height: first ? 0.325 : last ? 0.48 : i % 2 ? 0.57 : 0.36,
        size: first || last ? 1 : i % 2 ? 0.78 : 0.9,
        angle: first ? -0.48 : last ? -0.15 : i % 2 ? 0.48 : -0.36,
        alpha: first ? 0.68 : last ? 0.31 : 0.145,
      };
    });
    function measure() {
      sections.forEach((section, i) => {
        stops[i].top = section.offsetTop;
      });
      if (reduced.matches) restart();
    }
    function resize() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      const d = Math.min(devicePixelRatio, 1.6);
      canvas.width = w * d;
      canvas.height = h * d;
      context.setTransform(d, 0, 0, d, 0, 0);
      restart();
    }
    // Each filament connects the pupil to an independently rotating outer band.
    function drawIris(t: number, intensity: number, radius: number) {
      context.save();
      context.lineWidth = 0.0016;
      for (let i = 0; i < 240; i++) {
        const a = (i * tau) / 240 + t * 0.16;
        const b = a + 0.18 * Math.sin(a * 7 + t) + 0.23;
        const end = radius + 0.075 + nodes[i].r * 0.28;
        context.strokeStyle = colors[i % 3];
        context.globalAlpha = intensity * (0.12 + 0.28 * nodes[i].size);
        context.beginPath();
        context.moveTo(Math.cos(a) * radius, Math.sin(a) * radius);
        context.quadraticCurveTo(
          Math.cos(a) * 0.38,
          Math.sin(a) * 0.38,
          Math.cos(b) * end,
          Math.sin(b) * end,
        );
        context.stroke();
      }
      for (let band = 0; band < 4; band++) {
        const r = [radius, 0.42, 0.55, 0.67][band];
        const angle = t * (band % 2 ? -0.47 : 0.31) + band;
        context.strokeStyle = colors[band];
        context.globalAlpha = intensity * (band === 0 ? 0.94 : 0.56);
        context.lineWidth = band === 0 ? 0.004 : 0.002;
        context.setLineDash(
          band === 1
            ? [0.002, 0.014]
            : band === 3
              ? [0.1, 0.07, 0.005, 0.02]
              : [],
        );
        context.beginPath();
        context.arc(0, 0, r, angle, angle + tau * (band === 0 ? 1 : 0.81));
        context.stroke();
        context.setLineDash([]);
        for (let k = 0; k < 72; k++) {
          const a = angle + (k * tau) / 72;
          const len = k % 6 === 0 ? 0.028 : 0.009;
          context.beginPath();
          context.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          context.lineTo(Math.cos(a) * (r + len), Math.sin(a) * (r + len));
          context.stroke();
        }
        context.drawImage(
          stars[band],
          Math.cos(angle) * r - 0.06,
          Math.sin(angle) * r - 0.06,
          0.12,
          0.12,
        );
      }
      context.restore();
    }

    function draw(now: number) {
      if (!visible || document.hidden) return;
      const mobile = w < 768;
      if (!reduced.matches) {
        frame = requestAnimationFrame(draw);
        if (now - last < (mobile ? 32 : 22)) return;
        elapsed += Math.min(now - last, 60);
        last = now;
      }
      const t = elapsed * 0.00026;
      const probe = window.scrollY + 0.84 * h;
      let index = 0;
      while (index + 1 < stops.length && probe >= stops[index + 1].top) index++;
      const to = stops[index];
      const from = stops[Math.max(0, index - 1)];
      const progress =
        (probe - to.top) /
        Math.max(
          1,
          Math.min(h * 0.7, (stops[index + 1]?.top ?? Infinity) - to.top),
        );
      const f = reduced.matches ? 1 : smooth(progress);
      const hero = index === 0 ? 1 : index === 1 ? 1 - f : 0;
      const contact = index === stops.length - 1 ? f : 0;
      // Dim before crossing text, then brighten again near the outer edge.
      const crossing = index === 0 ? 0 : Math.sin(Math.PI * f);
      const opacity = mix(from.alpha, to.alpha, f) * (1 - 0.71 * crossing);
      canvas.style.opacity = String(opacity);
      const count = mobile ? 3000 : points.length;
      const nodeCount = mobile ? 150 : nodes.length;
      dx += (mx - dx) * 0.05;
      dy += (my - dy) * 0.05;
      context.clearRect(0, 0, w, h);
      context.save();
      const scale =
        Math.min(w * (mobile ? 0.51 : 0.36), h * 0.58) *
        mix(from.size, to.size, f);
      context.translate(
        w * mix(from.left, to.left, f) + dx * 24,
        h * mix(from.height, to.height, f) +
          (mobile ? hero * (99 - h * 0.325) : 0) -
          h * 0.1 * crossing +
          dy * (mobile ? 8 : 22),
      );
      context.scale(scale, scale);
      context.rotate(mix(from.angle, to.angle, f) + dx * 0.2);
      context.globalCompositeOperation = "lighter";
      context.globalAlpha = 1;
      context.drawImage(stars[2], -1.22, -0.67, 2.44, 1.34);
      context.drawImage(stars[0], -0.45, -0.17, 0.9, 0.34);
      const pupil = 0.17 + 0.014 * Math.sin(t * 2.3);
      const scan = Math.sin(t * 1.4) * 1.2;
      if (hero && !mobile) {
        context.save();
        context.rotate(0.48);
        context.translate(-0.82, -0.22);
        context.scale(0.47, 0.38);
        inference(context, reduced.matches ? 2 : t, 0.64 * hero);
        context.restore();
      }
      drawIris(t, 1, pupil);
      for (let i = 0; i < count; i++) {
        const p = points[i];
        const r = 0.075 + p.r ** 1.65 * 1.17;
        const a =
          (p.arm * tau) / 5 +
          r * 3.8 +
          t * 0.38 +
          p.z * (p.scatter ? 6 : 0.52) +
          0.13 * Math.sin(t + p.phase);
        const z = Math.sin(a) * r;
        const depth = 1 / (1 - z * 0.21);
        let x = Math.cos(a) * r * depth;
        let y =
          (z * (0.44 + dy * 0.18) +
            Math.sin(a * 3 + t + r * 4) * r * 0.18 +
            p.z * r * (p.scatter ? 1.3 : 0.19)) *
          depth;
        // A helical corona extends beyond the illuminated iris.
        const theta = p.phase + t * (0.25 + p.r * 0.22) + p.z * 0.22;
        const radius =
          pupil +
          0.015 +
          p.r ** 1.7 * 0.46 +
          0.045 * Math.sin(theta * 8 + t) * p.r;
        const corona = p.scatter ? 0.82 : 0;
        x = mix(Math.cos(theta) * radius, x, corona);
        y = mix(Math.sin(theta) * radius, y, corona);
        x *= 1 - 0.38 * contact;
        y *= 1 - 0.24 * contact;
        const color =
          p.arm === 2 ? 4 + (i % 2) : x < -0.12 ? 2 + (i % 2) : i % 3;
        if (i < nodeCount) {
          positions[i].x = x;
          positions[i].y = y;
        }
        const pulse = Math.max(0, 1 - Math.abs(x - scan) * 12);
        const size =
          (0.005 + 0.023 * p.size + 0.013 * pulse) *
          depth *
          (mobile ? 1.45 : 1);
        context.globalAlpha =
          (0.38 + 0.27 * Math.sin(p.phase + t * 3) + 0.3 * p.size) *
          (1 - 0.6 * p.r);
        context.drawImage(stars[color], x - size / 2, y - size / 2, size, size);
      }
      context.lineWidth = 0.0014;
      for (let i = 0; i < nodeCount; i++) {
        const a = positions[i];
        const color = a.x < 0 ? 3 : 0;
        context.strokeStyle = colors[color];
        for (let j = i + 1; j < nodeCount; j++) {
          const b = positions[j],
            x = b.x - a.x,
            y = b.y - a.y;
          const distance = x * x + y * y;
          if (distance > 0.022 || distance < 0.0015 || (i + j) % 3) continue;
          context.globalAlpha = 0.38 * (1 - distance / 0.022);
          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(b.x, b.y);
          context.stroke();
          if (j % 5 === 0) {
            const f = (t * 1.7 + nodes[i].r) % 1;
            context.globalAlpha = 0.9;
            context.drawImage(
              stars[color],
              a.x + x * f - 0.024,
              a.y + y * f - 0.024,
              0.048,
              0.048,
            );
          }
        }
        context.globalAlpha = 0.85;
        context.drawImage(stars[color], a.x - 0.021, a.y - 0.021, 0.042, 0.042);
      }

      context.globalCompositeOperation = "source-over";
      context.globalAlpha = 0.96;
      context.fillStyle = "#030410";
      context.beginPath();
      context.arc(0, 0, pupil - 0.004, 0, tau);
      context.fill();
      context.globalCompositeOperation = "lighter";
      context.translate(dx * 0.11, dy * 0.11);
      context.globalAlpha = 0.82;
      context.drawImage(stars[0], -0.84, -0.013, 1.68, 0.026);
      context.drawImage(stars[0], -0.105, -0.105, 0.21, 0.21);
      context.restore();
    }
    function move(e: PointerEvent) {
      if (reduced.matches) return;
      mx = e.clientX / w - 0.5;
      my = e.clientY / h - 0.5;
    }
    function restart() {
      cancelAnimationFrame(frame);
      last = -Infinity;
      draw(performance.now());
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      restart();
    });
    const layout = new ResizeObserver(measure);
    sections.forEach((section) => layout.observe(section));
    // Reduced motion uses a still frame and only updates at section boundaries.
    let stillIndex = -1;
    function updateStill() {
      if (!reduced.matches) return;
      const next = stops.findIndex(
        (stop) => stop.top > window.scrollY + 0.84 * h,
      );
      if (next === stillIndex) return;
      stillIndex = next;
      restart();
    }
    window.addEventListener("scroll", updateStill, { passive: true });
    observer.observe(canvas);
    resize();
    document.addEventListener("visibilitychange", restart);
    reduced.addEventListener("change", restart);
    const viewport = new ResizeObserver(resize);
    viewport.observe(canvas);
    window.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      layout.disconnect();
      window.removeEventListener("scroll", updateStill);
      document.removeEventListener("visibilitychange", restart);
      reduced.removeEventListener("change", restart);
      viewport.disconnect();
      window.removeEventListener("pointermove", move);
    };
  }, []);
  return (
    <canvas
      aria-hidden="true"
      ref={ref}
      className="pointer-events-none fixed inset-0 h-[100dvh] w-full max-md:brightness-75"
    />
  );
}
