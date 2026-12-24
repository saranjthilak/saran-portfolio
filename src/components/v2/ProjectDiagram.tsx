import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Bot, ChartColumn, Cloud, Cpu, Database, FileText, Image as Picture, Layers, Pause, Play, Search, Server, Workflow } from "lucide-react";
import type { Project } from "@/data/portfolio";
import styles from "./ProjectDiagram.module.css";

const icons: Record<string, typeof Cpu> = {
  bot: Bot, chart: ChartColumn, cloud: Cloud, cpu: Cpu, database: Database, file: FileText,
  image: Picture, layers: Layers, search: Search, server: Server, workflow: Workflow,
};

// Percent coordinates keep the optical paths aligned with the five blocks on resize.
const slots = [[17,21],[50,21],[83,21],[70,70],[29,70]];
const routes = ["M17 21 H50", "M50 21 H83", "M83 21 H94 V48 H70 V70", "M70 70 H29"];

export default function ProjectDiagram({ project, onBack }: { project: Project; onBack: () => void }) {
  const scene = useRef<HTMLDivElement>(null);
  const [selected,setSelected] = useState(0);
  const [preview,setPreview] = useState<number|null>(null);
  const [paused,setPaused] = useState(true);
  const index = preview ?? selected;
  const steps = project.pipeline;
  const move = (i: number) => {
    setSelected((i+steps.length)%steps.length);
    setPreview(null);
  };
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPaused(query.matches);
    sync();
    query.addEventListener("change",sync);
    return () => query.removeEventListener("change",sync);
  }, []);
  function tilt(x=0,y=0) {
    const board = scene.current;
    if (!board || paused) return;
    board.style.setProperty("--yaw", x*10+"deg");
    board.style.setProperty("--pitch", -y*9+"deg");
  }
  return (
    <figure className={styles.frame} data-paused={paused} aria-label={project.title+" pipeline"}>
      <div className={styles.bar}>
        <button type="button" onClick={onBack}><ArrowLeft size={15}/>Overview</button>
        <div className={styles.controls}>
          <button type="button" aria-label="Previous stage" onClick={() => move(selected-1)}><ArrowLeft size={16}/></button>
          <button type="button" aria-label="Next stage" onClick={() => move(selected+1)}><ArrowRight size={16}/></button>
        </div>
        <button type="button" onClick={() => setPaused(!paused)}>
          {paused ? <Play size={13}/> : <Pause size={13}/>} {paused ? "Play" : "Pause"}
        </button>
      </div>
      <div className={styles.stage} onPointerLeave={() => tilt()} onPointerMove={event => {
        if (paused || event.pointerType !== "mouse") return;
        const r = event.currentTarget.getBoundingClientRect();
        tilt((event.clientX-r.left)/r.width-.5,(event.clientY-r.top)/r.height-.5);
      }}>
        <div className={styles.scene} ref={scene}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {routes.map((d,i) => (
              <g key={d} data-lit={i===index || i+1===index}>
                <path d={d} vectorEffect="non-scaling-stroke" />
                <path d={d} pathLength={100} vectorEffect="non-scaling-stroke" />
              </g>
            ))}
          </svg>
          {steps.map((step,i) => {
            const Icon = icons[step.icon] ?? Cpu;
            return (
              <button key={step.label} className={styles.node} type="button"
                style={{left:slots[i][0]+"%",top:slots[i][1]+"%", "--order": i} as CSSProperties}
                onMouseEnter={() => setPreview(i)} onMouseLeave={() => setPreview(null)}
                onClick={() => move(i)} onFocus={() => setPreview(i)} onBlur={() => setPreview(null)}
                aria-pressed={i===selected} data-lit={i===index}>
                <span className={styles.block} aria-hidden="true">
                  <span className={styles.plinth}/>
                  <span className={styles.left}/>
                  <span className={styles.right}/>
                  <span className={styles.lid}><Icon strokeWidth={1.7}/></span>
                </span>
                <span className={styles.label}>{step.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      <figcaption className={styles.info} aria-live="polite">
        <div>
          <strong><small>0{index+1} / 0{steps.length}</small> {steps[index].label}</strong>
        </div>
        <p>{steps[index].detail}</p>
      </figcaption>
    </figure>
  );
}
