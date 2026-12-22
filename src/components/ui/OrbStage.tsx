"use client";

import { mapSize, studioMap } from "./studioMap";
import { useEffect, useRef } from "react";
import { softwareOrb } from "./softwareOrb";
import * as THREE from "three";

const vertexShader = `
  uniform float time;
  varying vec3 point;
  void main() {
    vec3 p = normalize(position);
    vec3 q = p * 4.0 + time * vec3(.55,-.42,.36);
    q += .8 * sin(q.zxy + time * .3);
    float swell = dot(sin(q) * cos(q.yzx), vec3(.068));
    float ripples = dot(sin(q * 2.4 + sin(q.yzx)), vec3(.017));
    ripples += .009 * sin(4. * q.x + q.y) * cos(4. * q.z - time);
    point = (modelViewMatrix * vec4(p * (1. + swell + ripples), 1.)).xyz;
    gl_Position = projectionMatrix * vec4(point, 1.);
  }
`;

const fragmentShader = `
  uniform sampler2D studio;
  varying vec3 point;
  void main() {
    vec3 n = normalize(cross(dFdx(point), dFdy(point)));
    vec3 r = reflect(vec3(0.,0.,-1.), n);
    float h = .52*point.y + .30*point.x + .31*r.y + .18*r.x;
    vec3 c = mix(vec3(.025,.014,.09), vec3(.28,.15,.91), smoothstep(-.32,.18,h));
    c = mix(c,vec3(.98,.11,.48),smoothstep(.16,.50,h));
    c = mix(c,vec3(1.,.7,.28),smoothstep(.49,.8,h));
    float transmission = .48 + .52*abs(r.z);
    vec3 reflected = texture2D(studio, n.xy*.5+.5).rgb;
    gl_FragColor = vec4(c*transmission + reflected,1.);
  }
`;

export default function OrbStage() {
  const holder = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const stage = holder.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const contact = document.getElementById("contact");
    let entry = 0;
    let target = 0;
    let progress = 0;
    let travelFrame = 0;
    let previousTime = 0;

    function ease(value: number) {
      const f = Math.min(1, Math.max(0, value));
      return f * f * (3 - 2 * f);
    }

    function placeOrb() {
      // Overlap the end of the descent with the turn toward the center.
      const descent = ease(entry / .58);
      const center = ease((entry - .38) / .62);
      const glow = ease(entry);
      stage.style.setProperty("--contact-descent", String(descent));
      stage.style.setProperty("--contact-center", String(center));
      stage.style.setProperty("--contact-focus", String(glow));
      stage.style.opacity = String(1 - progress * .82 + glow * .44);
      stage.style.transform = motion.matches ? "" : "translateX(" + progress * 34 * (1 - center) + "%)";
    }

    function travel(now: number) {
      const dt = Math.min(50, Math.max(0, now - previousTime));
      previousTime = now;
      // Dampen wheel and anchor jumps before evaluating the path.
      entry += (target - entry) * (1 - Math.exp(-dt / 155));
      if (Math.abs(target - entry) < .001) entry = target;
      placeOrb();
      travelFrame = entry === target ? 0 : requestAnimationFrame(travel);
    }

    function scroll() {
      progress = Math.min(1, Math.max(0, window.scrollY / innerHeight * 1.2));
      const bounds = contact?.getBoundingClientRect();
      const top = bounds?.top ?? innerHeight;
      const distance = Math.min(innerHeight * .96, (bounds?.height ?? innerHeight) * .85);
      target = Math.min(1, Math.max(0, (innerHeight - top) / Math.max(1, distance)));
      if (motion.matches) {
        cancelAnimationFrame(travelFrame);
        travelFrame = 0;
        entry = Number(target >= .75);
        placeOrb();
      } else if (!travelFrame) {
        if (entry === target) {
          placeOrb();
        } else {
          previousTime = performance.now();
          travelFrame = requestAnimationFrame(travel);
        }
      }
    }
    const layout = new ResizeObserver(scroll);
    layout.observe(document.body);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    motion.addEventListener("change", scroll);
    scroll();
    function disconnectLayout() {
      cancelAnimationFrame(travelFrame);
      layout.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      motion.removeEventListener("change", scroll);
    }
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
    if (!context) {
      const fallback = softwareOrb(canvas);
      if (!fallback) return disconnectLayout;
      const { render, glow } = fallback;
      stage.append(glow);
      stage.append(canvas);
      stage.classList.add("rendered");
      let frame = 0, last = -Infinity, yaw = 0, pitch = 0;
      const draw = (now: number) => {
        if (document.hidden) return;
        if (!motion.matches) frame = requestAnimationFrame(draw);
        if (now - last < (progress === 1 && entry === 0 ? 100 : 40)) return;
        last = now;
        const t = motion.matches ? 0 : now / 1000;
        render(t, t * .14 + yaw, t * .09 + pitch);
      };
      const refresh = () => {
        cancelAnimationFrame(frame);
        last = -Infinity;
        draw(performance.now());
      };
      const pointer = (event: PointerEvent) => {
        yaw = (event.clientX / innerWidth - .5) * .22;
        pitch = (event.clientY / innerHeight - .5) * .22;
      };
      window.addEventListener("pointermove", pointer);
      motion.addEventListener("change", refresh);
      document.addEventListener("visibilitychange", refresh);
      refresh();
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("pointermove", pointer);
        motion.removeEventListener("change", refresh);
        document.removeEventListener("visibilitychange", refresh);
        glow.remove();
        canvas.remove();
        stage.classList.remove("rendered");
        disconnectLayout();
      };
    }
    const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1.2,1.2,1.2,-1.2,.1,8);
    camera.position.z = 3;
    const geometry = new THREE.IcosahedronGeometry(1, 96);
    const time = { value: 0 };
    const studio = new THREE.DataTexture(studioMap(), mapSize, mapSize);
    studio.magFilter = studio.minFilter = THREE.LinearFilter;
    studio.needsUpdate = true;
    const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { time, studio: { value: studio } } });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
    stage.append(canvas);
    stage.classList.add("rendered");

    let frame = 0;
    let last = 0;
    let x = 0, y = 0;
    function draw(now: number) {
      if (!motion.matches) {
        time.value += Math.min(now - last, 50) / 1000;
        mesh.rotation.y = time.value * .14 + x;
        mesh.rotation.x = time.value * .09 + y;
        frame = requestAnimationFrame(draw);
      }
      last = now;
      renderer.render(scene, camera);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      if (!document.hidden) draw(performance.now());
    }
    function pointer(event: PointerEvent) {
      x = (event.clientX / innerWidth - .5) * .22;
      y = (event.clientY / innerHeight - .5) * .22;
    }
    const observer = new ResizeObserver(() => {
      const size = Math.min(1280, stage.clientWidth * devicePixelRatio);
      renderer.setSize(size, size, false);
      refresh();
    });
    observer.observe(stage);
    window.addEventListener("pointermove", pointer);
    motion.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    refresh();
    return () => {
      observer.disconnect();
      window.removeEventListener("pointermove", pointer);
      disconnectLayout();
      motion.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
      cancelAnimationFrame(frame);
      geometry.dispose();
      studio.dispose();
      material.dispose();
      renderer.dispose();
      canvas.remove();
      stage.classList.remove("rendered");
    };
  }, []);
  return <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden">
    <div className="liquid-orb" ref={holder} />
  </div>;
}
