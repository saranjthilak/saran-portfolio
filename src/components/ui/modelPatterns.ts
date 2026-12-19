type Point = [number, number];
type Canvas = CanvasRenderingContext2D;
const palette = ["#53faff", "#bb8aff", "#ff63c6", "#ffb357"];
const tau = Math.PI * 2;

function line(ctx: Canvas, a: Point, b: Point, color: string, alpha: number) {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(...a);
  ctx.lineTo(...b);
  ctx.stroke();
}
function dot(ctx: Canvas, p: Point, r: number, color: string, alpha: number) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(...p, r, 0, tau);
  ctx.fill();
}

// Fixed illustrative weights. The pulse position follows the forward pass.
const widths = [4, 7, 6, 3];
const layers = widths.map((width, k) =>
  Array.from(
    { length: width },
    (_, i): Point => [(k - 1.5) * 0.45, (i - (width - 1) / 2) * 0.207],
  ),
);
const weights = layers
  .slice(1)
  .map((layer, k) =>
    layer.map((_, j) =>
      layers[k].map(
        (_, i) => Math.sin((i + 1) * 13 + (j + 3) * 7.8 + k * 4.2) * 1.4,
      ),
    ),
  );

export function inference(ctx: Canvas, t: number, opacity: number) {
  const sweep = t * 3.5;
  const sample = Math.floor(sweep / 4);
  let values = layers[0].map(
    (_, i) => 0.5 + 0.47 * Math.cos(sample * 2 + i * 1.4),
  );
  ctx.lineWidth = 0.002;
  layers.forEach((layer, k) => {
    const progress = (sweep % 4) - k;
    layer.forEach((p, i) => {
      const value = values[i];
      const color = palette[k];
      if (k < weights.length)
        layers[k + 1].forEach((q, j) => {
          const contribution = weights[k][j][i] * value;
          const ink = contribution > 0 ? palette[0] : palette[2];
          line(
            ctx,
            p,
            q,
            ink,
            opacity * (0.11 + 0.32 * Math.abs(contribution)),
          );
          if (progress >= 0 && progress < 1 && Math.abs(contribution) > 0.26) {
            dot(
              ctx,
              [
                p[0] + (q[0] - p[0]) * progress,
                p[1] + (q[1] - p[1]) * progress,
              ],
              0.006,
              ink,
              opacity,
            );
          }
        });
      dot(ctx, p, 0.039, color, opacity * 0.25);
      dot(ctx, p, 0.009 + 0.019 * value, color, opacity);
      dot(ctx, p, 0.006, "white", opacity);
      ctx.globalAlpha = opacity * 0.9;
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.arc(...p, 0.045, 0, tau);
      ctx.stroke();
    });
    if (k < weights.length)
      values = weights[k].map((row) => {
        const sum = row.reduce((acc, w, i) => acc + w * values[i], 0);
        return 1 / (1 + Math.exp(-sum));
      });
  });
}

// Reproducible synthetic observations, independent of portfolio data.
const samples: Point[] = Array.from({ length: 360 }, (_, i) => {
  const a = i * 2.39996,
    r = 0.37 * Math.sqrt((i + 0.5) / 360);
  const group = ((i % 3) * tau) / 3;
  return [
    0.51 * Math.cos(group) + r * Math.cos(a),
    0.44 * Math.sin(group) + r * Math.sin(a),
  ];
});
const distance = (a: Point, b: Point) =>
  (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
function lloyd(centers: Point[]) {
  const sums = centers.map(() => [0, 0, 0]);
  const labels = samples.map((p) => {
    const nearest = centers.reduce(
      (best, c, i) => (distance(p, c) < distance(p, centers[best]) ? i : best),
      0,
    );
    const sum = sums[nearest];
    sum[0] += p[0];
    sum[1] += p[1];
    sum[2]++;
    return nearest;
  });
  const next = sums.map(
    ([x, y, n], i): Point => (n ? [x / n, y / n] : centers[i]),
  );
  return { centers, labels, next };
}
const steps = [
  lloyd([
    [0.68, -0.12],
    [0.38, 0.2],
    [0.29, -0.1],
  ]),
];
for (let i = 1; i < 7; i++) steps.push(lloyd(steps[i - 1].next));

export function clustering(ctx: Canvas, t: number, opacity: number) {
  const phase = (t * 3) % steps.length;
  const index = Math.floor(phase);
  const { labels, centers, next } = steps[index];
  const f = Math.min(1, (phase - index) * 1.5);
  ctx.lineWidth = 0.002;
  samples.forEach((p, i) => {
    const k = labels[i];
    if (i % 5 === 0) line(ctx, p, centers[k], palette[k], opacity * 0.17);
    dot(ctx, p, 0.005 + (i % 4) * 0.001, palette[k], opacity);
  });
  centers.forEach(([x, y], k) => {
    for (let j = 0; j < index; j++)
      line(ctx, steps[j].centers[k], steps[j].next[k], palette[k], opacity);
    const p: Point = [x + (next[k][0] - x) * f, y + (next[k][1] - y) * f];
    line(ctx, [x, y], p, palette[k], opacity);
    dot(ctx, p, 0.045, palette[k], opacity * 0.38);
    dot(ctx, p, 0.014, "white", opacity);
    ctx.strokeStyle = palette[k];
    ctx.globalAlpha = opacity;
    ctx.strokeRect(p[0] - 0.03, p[1] - 0.03, 0.06, 0.06);
  });
}

// The centered orthogonal grid makes the two least-squares slopes independent.
const data = Array.from({ length: 81 }, (_, i) => {
  const x = ((i % 9) - 4) / 5,
    z = (Math.floor(i / 9) - 4) / 5;
  return { x, z, y: 0.48 * x - 0.26 * z + 0.26 * Math.sin(i * 31.81) };
});
const intercept = data.reduce((s, p) => s + p.y, 0) / data.length;
const slope = (key: "x" | "z") =>
  data.reduce((s, p) => s + p[key] * p.y, 0) /
  data.reduce((s, p) => s + p[key] ** 2, 0);
const a = slope("x"),
  b = slope("z");

export function regression(ctx: Canvas, t: number, opacity: number) {
  const angle = 0.55 + 0.28 * Math.sin(t);
  const fit = Math.min(1, (t % 3) * 0.85);
  const project = (
    x: number,
    z: number,
    y = fit * (a * x + b * z + intercept),
  ): Point => [
    x * Math.cos(angle) - z * Math.sin(angle),
    0.34 * (x * Math.sin(angle) + z * Math.cos(angle)) - y,
  ];
  ctx.lineWidth = 0.0025;
  for (let i = -5; i <= 5; i++) {
    line(
      ctx,
      project(-1, i / 5),
      project(1, i / 5),
      palette[0],
      opacity * 0.65,
    );
    line(ctx, project(i / 5, -1), project(i / 5, 1), palette[1], opacity * 0.8);
  }
  for (const { x, y, z } of data) {
    const p = project(x, z, y);
    const ink = y > fit * (a * x + b * z + intercept) ? palette[2] : palette[3];
    line(ctx, p, project(x, z), ink, opacity * 0.58);
    dot(ctx, p, 0.01, ink, opacity);
  }
}
