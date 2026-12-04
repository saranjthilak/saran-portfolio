"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const NOISE_GLSL = /* glsl */ `
  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3d(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);

    return mix(
      mix(
        mix(hash31(i + vec3(0, 0, 0)), hash31(i + vec3(1, 0, 0)), f.x),
        mix(hash31(i + vec3(0, 1, 0)), hash31(i + vec3(1, 1, 0)), f.x),
        f.y
      ),
      mix(
        mix(hash31(i + vec3(0, 0, 1)), hash31(i + vec3(1, 0, 1)), f.x),
        mix(hash31(i + vec3(0, 1, 1)), hash31(i + vec3(1, 1, 1)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm3d(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise3d(p);
      p = p * 2.02 + vec3(17.1, 31.7, 11.3);
      a *= 0.5;
    }
    return v;
  }

  vec3 displaceOrb(vec3 pos, float t) {
    float n1 = fbm3d(pos * 1.15 + vec3(t * 0.22, t * 0.16, -t * 0.19));
    float n2 = sin(pos.x * 2.1 + t * 0.7) * cos(pos.y * 2.0 - t * 0.55) * 0.14;
    float disp = (n1 - 0.5) * 0.78 + n2;
    return pos + normalize(pos) * disp;
  }
`;

export default function OrbStage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setUseFallback(true);
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      setUseFallback(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 6.2);

    // High-subdivision smooth sphere for liquid-metal morphing
    const geometry = new THREE.IcosahedronGeometry(1.55, 44);
    const uniforms = {
      uTime: { value: 0 },
    };

    const material = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#22124d"),
      emissive: new THREE.Color("#14092e"),
      emissiveIntensity: 0.45,
      roughness: 0.16,
      metalness: 0.28,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      iridescence: 1.0,
      iridescenceIOR: 1.48,
      iridescenceThicknessRange: [180, 520],
      transparent: true,
      opacity: 1,
    });

    material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uniforms.uTime;
      shader.vertexShader =
        `uniform float uTime;\n${NOISE_GLSL}\n` +
        shader.vertexShader
          .replace(
            "#include <beginnormal_vertex>",
            `
            #include <beginnormal_vertex>
            vec3 p0 = displaceOrb(position, uTime);
            float eps = 0.02;
            vec3 px = displaceOrb(position + vec3(eps, 0.0, 0.0), uTime);
            vec3 py = displaceOrb(position + vec3(0.0, eps, 0.0), uTime);
            vec3 pz = displaceOrb(position + vec3(0.0, 0.0, eps), uTime);
            vec3 displacedNormal = normalize(cross(px - p0, py - p0));
            if (dot(displacedNormal, position) < 0.0) displacedNormal = -displacedNormal;
            objectNormal = normalize(mix(objectNormal, displacedNormal, 0.72));
            `
          )
          .replace(
            "#include <begin_vertex>",
            `
            #include <begin_vertex>
            transformed = displaceOrb(position, uTime);
            `
          );
    };

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    // Multi-colored editorial lighting matching --grad (#8f7bff -> #ff5c9a -> #ffb25c)
    const ambientLight = new THREE.AmbientLight("#1b0f5c", 1.1);
    scene.add(ambientLight);

    const amberKey = new THREE.DirectionalLight("#ffb25c", 3.4);
    amberKey.position.set(3.5, 4.0, 3.2);
    scene.add(amberKey);

    const roseFill = new THREE.PointLight("#ff5c9a", 18, 16);
    roseFill.position.set(-3.2, 0.8, 3.5);
    scene.add(roseFill);

    const violetRim = new THREE.PointLight("#8f7bff", 20, 18);
    violetRim.position.set(-2.5, -2.5, -2.5);
    scene.add(violetRim);

    const cyanUnder = new THREE.PointLight("#60a5fa", 10, 14);
    cyanUnder.position.set(1.5, -3.5, 2.0);
    scene.add(cyanUnder);

    const specHighlight = new THREE.PointLight("#ffffff", 14, 15);
    specHighlight.position.set(1.8, 3.6, 4.2);
    scene.add(specHighlight);

    // Scroll & pointer state
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const scrollState = { target: 0, current: 0 };

    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = e.clientX / window.innerWidth - 0.5;
      pointer.targetY = e.clientY / window.innerHeight - 0.5;
    };

    const onScroll = () => {
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      scrollState.target = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    onScroll();

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      uniforms.uTime.value = elapsed;

      // Smooth pointer & scroll
      pointer.x += (pointer.targetX - pointer.x) * 0.05;
      pointer.y += (pointer.targetY - pointer.y) * 0.05;
      scrollState.current += (scrollState.target - scrollState.current) * 0.06;

      const p = scrollState.current;
      const isMobile = window.innerWidth < 1024;

      // Interpolate position, scale, and intensity across Hero -> Middle -> Contact CTA
      let targetX = isMobile ? 0.55 : 1.75;
      let targetY = isMobile ? 0.35 : 0.15;
      let targetScale = isMobile ? 0.85 : 1.08;
      let targetOpacity = 1.0;

      if (p < 0.14) {
        // Hero -> Middle transition
        const t = Math.min(1, p / 0.14);
        const s = t * t * (3 - 2 * t);
        targetX = THREE.MathUtils.lerp(isMobile ? 0.55 : 1.75, isMobile ? 1.15 : 2.55, s);
        targetY = THREE.MathUtils.lerp(isMobile ? 0.35 : 0.15, -0.3, s);
        targetScale = THREE.MathUtils.lerp(isMobile ? 0.85 : 1.08, isMobile ? 0.72 : 0.88, s);
        targetOpacity = THREE.MathUtils.lerp(1.0, 0.34, s);
      } else if (p < 0.86) {
        // Middle sections: dimmed & hugged right
        targetX = isMobile ? 1.15 : 2.55;
        targetY = -0.3 + Math.sin(p * Math.PI) * 0.15;
        targetScale = isMobile ? 0.72 : 0.88;
        targetOpacity = 0.34;
      } else {
        // Contact CTA: sweep back to center-bottom and brighten
        const t = Math.min(1, (p - 0.86) / 0.12);
        const s = t * t * (3 - 2 * t);
        targetX = THREE.MathUtils.lerp(isMobile ? 1.15 : 2.55, 0, s);
        targetY = THREE.MathUtils.lerp(-0.3, isMobile ? -1.15 : -1.35, s);
        targetScale = THREE.MathUtils.lerp(isMobile ? 0.72 : 0.88, isMobile ? 1.05 : 1.38, s);
        targetOpacity = THREE.MathUtils.lerp(0.34, 1.0, s);
      }

      mesh.position.x = targetX + pointer.x * 0.28;
      mesh.position.y = targetY - pointer.y * 0.24;
      mesh.scale.setScalar(targetScale);
      material.opacity = targetOpacity;

      // Continuous slow organic rotation + subtle pointer tilt
      mesh.rotation.y = elapsed * 0.16 + pointer.x * 0.35;
      mesh.rotation.x = Math.sin(elapsed * 0.11) * 0.22 + pointer.y * 0.28;
      mesh.rotation.z = elapsed * 0.05;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      data-testid="orb-stage"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    >
      {useFallback ? (
        <div className="orb-fallback" />
      ) : (
        <div ref={containerRef} className="w-full h-full" />
      )}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#060608] to-transparent" />
    </div>
  );
}
