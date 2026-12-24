import { useEffect, useRef, useState } from "react";
import styles from "./ServicesSection.module.css";

interface Props {
  labels: string[][];
  active: number;
  node: number;
  paused: boolean;
  select: (layer: number, node: number) => void;
  hover: (layer: number | null) => void;
}

type Point = { x: number; y: number; z: number; layer: number; index: number };

// Project six rotating layers into one shared perspective view. Canvas 2D also
// works in browsers where hardware WebGL is disabled.
export default function NeuralCanvas({ labels, active, node, paused, select, hover }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const clock = useRef({ t: 0, x: 0, y: 0 });
  const points = useRef<Point[]>([]);
  const target = useRef({ x: 0, y: 0 });
  const [pointer, setPointer] = useState<Point | null>(null);
  const selection = useRef({active, node, pointer});
  const redraw = useRef<(() => void) | null>(null);
  useEffect(() => {
    selection.current = {active, node, pointer};
    if (paused) redraw.current?.();
  }, [active,node,pointer,paused]);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const css = getComputedStyle(canvas);
    const token = (key: string) => css.getPropertyValue("--"+key).trim();
    const colors = ["flow", "sky", "blue", "violet", "blue", "flow"].map(token);
    const white = token("light");
    const ink = token("ink-panel");
    let width = 0, height = 0, frame = 0, last = 0, visible = false;
    const state = clock.current;
    const dot = (x: number, y: number, r: number, color: string, alpha: number) => {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x,y,r,0,Math.PI*2);
      ctx.fill();
    };
    function draw(now: number) {
      if (!visible || document.hidden || !width || !height || !ctx) return;
      if (!paused) frame = requestAnimationFrame(draw);
      if (!paused && last && now-last < 30) return;
      if (!paused) {
        state.t += Math.min(50,now-last)/1000;
        state.x += (target.current.x-state.x)*.08;
        state.y += (target.current.y-state.y)*.08;
      }
      last = now;
      const {t,x: yaw,y: pitch} = state;
      const unit = width/labels.length;
      const scale = Math.min(1,width/800);
      const {active, node, pointer: focus} = selection.current;
      const current = focus?.layer ?? active;
      const selected = focus?.index ?? node;
      ctx.clearRect(0,0,width,height);
      const layers = labels.map((tools, layer) => tools.map((_,index) => {
        const v = index/(tools.length-1)-.5;
        const angle = v*4.6 + layer*1.12 + t*.34;
        const z = Math.cos(angle)*.85 + (layer-2.5)*yaw*.14;
        const perspective = 1/(1-z*.095);
        const radius = [.49,.66,.78,.78,.66,.49][layer];
        return {layer,index,z,
          x: unit*(layer+.5) + unit*(.185*Math.sin(angle)+yaw*z*.14)*perspective,
          y: height*(.5 + (v*radius + pitch*z*.06 + .022*Math.sin(layer+t*.7))*perspective)
        };
      }));
      points.current = layers.flat();
      ctx.globalCompositeOperation = "lighter";
      for (let l=0; l<layers.length-1; l++) {
        const gradient = ctx.createLinearGradient(unit*(l+.5),0,unit*(l+1.5),0);
        gradient.addColorStop(0,colors[l]);
        gradient.addColorStop(1,colors[l+1]);
        ctx.strokeStyle = gradient;
        for (const a of layers[l]) for (const b of layers[l+1]) {
          const lit = (current===l && selected===a.index) || (current===l+1 && selected===b.index);
          const path = (a.index*7+b.index*3+l)%5===0;
          ctx.lineWidth = lit ? 1.35 : .8;
          ctx.globalAlpha = lit ? .74 : .13+.045*(a.z+b.z);
          ctx.beginPath();
          ctx.moveTo(a.x,a.y);
          ctx.lineTo(b.x,b.y);
          ctx.stroke();
          if (!lit && !path) continue;
          const progress = (t*.52 + a.index*.34 + b.index*.53 + l*.19)%1;
          for (let k=0;k<7;k++) {
            const p = progress-k*.016;
            if (p<0) break;
            dot(a.x+(b.x-a.x)*p,a.y+(b.y-a.y)*p,(2.1-.21*k)*scale,
              k ? colors[l] : white,(lit ? .96 : .55)*(1-k/7));
          }
        }
      }
      for (const p of points.current) {
        const lit = current===p.layer && selected===p.index;
        const r = (lit ? 8 : 4.3+p.z*1.55)*Math.max(scale,.62);
        const color = colors[p.layer];
        const halo = ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r*5);
        halo.addColorStop(0,color);
        halo.addColorStop(1,"transparent");
        ctx.globalAlpha = lit ? .88 : .42;
        ctx.fillStyle = halo;
        ctx.fillRect(p.x-r*5,p.y-r*5,r*10,r*10);
        ctx.globalCompositeOperation = "source-over";
        dot(p.x,p.y,r,color,.96);
        dot(p.x-r*.18,p.y-r*.2,r*.52,white,.92);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.globalAlpha = lit ? .95 : .36;
        ctx.beginPath();
        ctx.arc(p.x,p.y,r*(lit ? 2.1+.15*Math.sin(t*3) : 1.65),0,2*Math.PI);
        ctx.stroke();
        ctx.globalCompositeOperation = "lighter";
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      const anchor = layers[current][selected];
      const label = labels[current][selected];
      ctx.font = "500 12px ui-monospace, monospace";
      const w = ctx.measureText(label).width + 20;
      const left = Math.max(3, Math.min(width-w-3, anchor.x-w/2));
      const top = anchor.y < 52 ? anchor.y + 15 : anchor.y - 44;
      ctx.beginPath();
      ctx.roundRect(left, top, w, 25, 7);
      ctx.fillStyle = ink;
      ctx.fill();
      ctx.strokeStyle = colors[current];
      ctx.stroke();
      ctx.fillStyle = white;
      ctx.fillText(label,left+10,top+17);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      last = 0;
      draw(performance.now());
    }
    const resize = new ResizeObserver(() => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const ratio = Math.min(devicePixelRatio,2);
      canvas.width = width*ratio;
      canvas.height = height*ratio;
      ctx.setTransform(ratio,0,0,ratio,0,0);
      refresh();
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    redraw.current = refresh;
    observer.observe(canvas);
    resize.observe(canvas);
    document.addEventListener("visibilitychange",refresh);
    return () => {
      cancelAnimationFrame(frame);
      redraw.current = null;
      resize.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange",refresh);
    };
  }, [labels,paused]);

  function hit(x: number,y: number) {
    const rect = ref.current!.getBoundingClientRect();
    const dx = x-rect.left, dy = y-rect.top;
    target.current = {x: dx/rect.width*2-1,y: dy/rect.height*2-1};
    let nearest: Point | null = null, distance = 24;
    for (const p of points.current) {
      const d = Math.hypot(p.x-dx,p.y-dy);
      if (d<distance) { nearest=p; distance=d; }
    }
    return nearest;
  }
  return <canvas ref={ref} className={styles.canvas} aria-hidden="true"
    onPointerMove={e => {
      if (e.pointerType !== "mouse") return;
      const point = hit(e.clientX,e.clientY);
      setPointer(prev => prev?.index === point?.index && prev?.layer === point?.layer ? prev : point);
      e.currentTarget.style.cursor = point ? "pointer" : "default";
      hover(point?.layer ?? null);
    }}
    onPointerLeave={() => { setPointer(null); hover(null); target.current={x:0,y:0}; }}
    onClick={e => {
      const p = hit(e.clientX,e.clientY);
      if (p) select(p.layer,p.index);
    }}
  />;
}
