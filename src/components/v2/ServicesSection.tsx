"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, Network, Pause, Play } from "lucide-react";
import { projects } from "@/data/portfolio";
import SectionMark from "./SectionMark";
import EditorialHeading from "./EditorialHeading";
import NeuralCanvas from "./NeuralCanvas";
import styles from "./ServicesSection.module.css";

const domains = [
  {
    name: "Cloud", title: "Cloud infrastructure", project: "NODE-0xDIVVY-GCP",
    description: "Provision the infrastructure that hosts data jobs and AI services, with repeatable deployments and visibility into costs.",
    tools: { Terraform: "Define infrastructure as code", AWS: "Host cloud workloads", GCP: "Run managed data services", Kubernetes: "Orchestrate containers", FinOps: "Track cloud costs" },
  },
  {
    name: "Data", title: "Data engineering", project: "NODE-0xDIVVY-GCP",
    description: "Bring raw events into the warehouse, validate data contracts and make each transformation safe to rerun.",
    tools: { Airflow: "Schedule and retry ingestion jobs", dbt: "Transform and test warehouse models", BigQuery: "Query analytical datasets", Snowflake: "Store and process data", "Looker Studio": "Visualize pipeline outputs" },
  },
  {
    name: "Retrieval", title: "Generative AI & RAG", project: "NODE-0xRAG-PROD",
    description: "Combine semantic and keyword search, rerank the results and ground each generated answer in evidence from the source documents.",
    tools: { LangChain: "Orchestrate retrieval and generation", Embeddings: "Encode meaning as vectors", FAISS: "Find nearest vectors", ChromaDB: "Index document chunks", Reranking: "Score passages against the query", Guardrails: "Check generated answers" },
  },
  {
    name: "Inference", title: "Model operations & serving", project: "NODE-0xTRITON-CLIP",
    description: "Register models, serve quantized inference and monitor drift as new versions roll out through canary deployments.",
    tools: { Triton: "Serve models on GPUs", CLIP: "Encode images and text", MLflow: "Track experiments and model versions", Docker: "Package inference services", Python: "Build model pipelines", HuggingFace: "Load pretrained models" },
  },
  {
    name: "Interfaces", title: "Full-stack AI interfaces", project: "NODE-0xCAR-RAG",
    description: "Connect AI services to responsive clients with typed APIs and stream generated tokens as they arrive.",
    tools: { FastAPI: "Expose inference endpoints", React: "Build interactive clients", "Next.js": "Render web applications", TypeScript: "Type API contracts", WebSocket: "Stream responses", PostgreSQL: "Persist application data" },
  },
  {
    name: "Reliability", title: "High availability & operations", project: "NODE-0xTRITON-CLIP",
    description: "Monitor latency and availability, isolate failing dependencies and keep critical services running during incidents.",
    tools: { Prometheus: "Collect service metrics", Grafana: "Visualize system health", Failover: "Route traffic to healthy replicas", "Circuit breakers": "Contain cascading failures", "Incident SRE": "Diagnose and recover services" },
  },
];

function Inspector({ index, active, select, tool, setTool, highlight }: {
  index: number; active: boolean; tool: number; setTool: (i: number) => void; select: (index: number) => void; highlight: (node: number | null) => void;
}) {
  const domain = domains[index];
  const project = projects.find(p => p.nodeId === domain.project);

  const [preview, setPreview] = useState<number | null>(null);
  const tools = Object.entries(domain.tools);
  const current = preview ?? tool;
  const change = (next: number | null) => {
    setPreview(next);
    highlight(next);
  };

  return (
    <div hidden={!active} id={`domain-${index}`} className={styles.inspector}>
      <div className={styles.details}>
        <div>
          <h3 className="display">{domain.title}</h3>
          <p>{domain.description}</p>
        </div>
        <div>
          <div className={styles.tools} onMouseLeave={() => change(null)}>
            {tools.map(([name], i) => (
              <button key={name} type="button" aria-pressed={tool === i}
                data-lit={current === i} onMouseEnter={() => change(i)}
                onFocus={() => change(i)} onBlur={() => change(null)}
                onClick={() => { setTool(i); setPreview(null); }}>
                {name}
              </button>
            ))}
          </div>
          <p className={styles.caption}>{tools[current][1]}</p>
        </div>
      </div>
      {project && (
        <details className={styles.example}>
          <summary><Network size={17} /> <span>Explore pipeline · {project.title}</span><ChevronDown size={16} /></summary>
          <ol>
            {project.pipeline.map((step, i) => (
              <li key={step.label}>{i > 0 && <ArrowRight size={15} />} {step.label}</li>
            ))}
          </ol>
          <a href={project.url} target="_blank" rel="noreferrer">View repository <ArrowUpRight size={15} /></a>
        </details>
      )}
      <div className={styles.connections}>
        {index > 0 && <button type="button" onClick={() => select(index-1)}><ArrowLeft size={15}/>{domains[index-1].name}</button>}
        {index < domains.length-1 && <button type="button" onClick={() => select(index+1)}>{domains[index+1].name}<ArrowRight size={15}/></button>}
      </div>
    </div>
  );
}

export default function ServicesSection() {
  const [active, setActive] = useState(2);
  const [choices, setChoices] = useState(() => domains.map(() => 0));
  const [node, setNode] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [paused, setPaused] = useState(true);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPaused(motion.matches);
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);
  const select = (i: number) => {
    setActive(i);
    setHover(null);
    setNode(null);
  };
  const pick = (i: number, tool: number) => {
    select(i);
    setChoices(previous => previous.map((value, index) => index === i ? tool : value));
  };
  const navigate = (i: number) => {
    select(i);
    requestAnimationFrame(() => {
      buttons.current[i]?.focus({ preventScroll: true });
      buttons.current[i]?.scrollIntoView({ block: "nearest", behavior: "instant" });
    });
  };

  return (
    <section id="skills" aria-labelledby="skills-heading" className="relative py-20 sm:py-28">
      <div className="shell">
        <div className="hairline" />
        <div className="grid grid-cols-12 gap-6 py-8">
          <div className="col-span-12 lg:col-span-3"><SectionMark number={2} title="Skills" /></div>
          <div className="col-span-12 lg:col-span-9">
            <EditorialHeading id="skills-heading" lead="Systems I design," accent="build and run." />
          </div>
        </div>
        <div className="hairline" />
        <div className={styles.surface} data-paused={paused}>
          <div className={styles.toolbar}>
            <span className="eyebrow"><Network size={16}/> System architecture</span>
            <button type="button" onClick={() => setPaused(!paused)}>
              {paused ? <Play size={14}/> : <Pause size={14}/>} {paused ? "Play" : "Pause"}
            </button>
          </div>
          <NeuralCanvas labels={labels} active={hover ?? active} node={hover === null ? node ?? choices[active] : choices[hover]}
            paused={paused} select={pick} hover={setHover} />
          <div className={styles.grid}>
            {domains.map((domain, i) => (
              <div key={domain.name} className={styles.group}>
                <button type="button" ref={el => { buttons.current[i] = el; }}
                  className={styles.selector} aria-expanded={active === i} aria-controls={`domain-${i}`}
                  onClick={() => select(i)} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                  <small>0{i+1}</small>{domain.name}<ChevronDown size={16}/>
                </button>
                <Inspector index={i} active={active === i} select={navigate} tool={choices[i]} setTool={n => pick(i,n)} highlight={setNode}/>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const labels = domains.map(d => Object.keys(d.tools));
