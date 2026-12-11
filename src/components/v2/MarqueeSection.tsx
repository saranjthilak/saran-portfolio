"use client";

/* ─── Gradient dot separator ─────────────────────────────────────── */
const Dot = () => (
  <span
    className="h-2.5 w-2.5 rounded-full flex-shrink-0"
    style={{
      background: "linear-gradient(100deg, #8f7bff 0%, #ff5c9a 52%, #ffb25c 100%)",
    }}
  />
);

/* ─── Row 1 items (solid serif) ──────────────────────────────────── */
const ROW1_ITEMS = [
  "ChromaDB", "AWS", "Docker", "Kubernetes", "Terraform",
  "PostgreSQL", "LangChain", "Airflow", "DBT", "BigQuery", "FastAPI",
];

/* ─── Row 2 items (outline italic serif) ─────────────────────────── */
const ROW2_ITEMS = [
  "Python", "Poetry", "MLflow", "Groq", "HuggingFace",
  "Prometheus", "Grafana", "Vercel", "React", "TypeScript",
];

/* ─── A single copy of the item list ─────────────────────────────── */
function ItemList({
  items,
  outline,
  "aria-hidden": ariaHidden,
}: {
  items: string[];
  outline?: boolean;
  "aria-hidden"?: boolean;
}) {
  return (
    <div
      className="flex items-center gap-10 shrink-0 min-w-full"
      aria-hidden={ariaHidden}
    >
      {items.map((item, i) => (
        <div key={`${item}-${i}`} className="flex items-center gap-10 shrink-0">
          <span
            className={
              outline
                ? "font-serif italic text-5xl sm:text-7xl outline-text select-none"
                : "font-serif text-5xl sm:text-7xl select-none"
            }
            style={
              outline
                ? { WebkitTextStroke: "1px rgba(242,239,233,0.32)", color: "transparent" }
                : { color: "#f2efe9", fontWeight: 400 }
            }
          >
            {item}
          </span>
          <Dot />
        </div>
      ))}
    </div>
  );
}

/* ─── MarqueeSection ─────────────────────────────────────────────── */
const MarqueeSection = () => {
  return (
    <section
      className="border-y border-white/10 bg-[#060608]/60 py-8 sm:py-10 backdrop-blur-sm overflow-hidden"
      style={{
        maskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
        WebkitMaskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
      }}
    >
      {/* Row 1 — scrolls left */}
      <div className="flex overflow-hidden mb-6 sm:mb-8">
        <div className="flex animate-marquee-left">
          <ItemList items={ROW1_ITEMS} />
          <ItemList items={ROW1_ITEMS} aria-hidden />
        </div>
      </div>

      {/* Row 2 — scrolls right */}
      <div className="flex overflow-hidden">
        <div className="flex animate-marquee-right">
          <ItemList items={ROW2_ITEMS} outline />
          <ItemList items={ROW2_ITEMS} outline aria-hidden />
        </div>
      </div>
    </section>
  );
};

export default MarqueeSection;
