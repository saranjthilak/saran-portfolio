"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const PALETTE = [
  new THREE.Color("#8f7bff"), // violet
  new THREE.Color("#ff5c9a"), // rose
  new THREE.Color("#ffb25c"), // amber
  new THREE.Color("#60a5fa"), // cyan
];

const POINT_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uScroll;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;

    vec3 pos = position;
    // Gentle 3D organic wave drift
    pos.x += sin(uTime * 0.35 + aPhase + pos.y * 0.45) * 0.18;
    pos.y += cos(uTime * 0.28 + aPhase * 1.3 + pos.x * 0.4) * 0.18;
    pos.z += sin(uTime * 0.22 + aPhase * 0.7) * 0.14;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = -mvPosition.z;

    // Depth fade so distant nodes stay subtle and foreground text remains crisp
    float depthFade = smoothstep(14.0, 2.5, dist);
    // Subtle pulse per node
    float pulse = 0.75 + 0.25 * sin(uTime * 1.1 + aPhase * 2.0);
    // Dim slightly in mid-scroll sections so body copy stays effortlessly readable
    float scrollDim = 1.0 - 0.32 * sin(uScroll * 3.14159);

    vAlpha = depthFade * pulse * scrollDim * 0.85;
    gl_PointSize = aSize * uPixelRatio * (18.0 / max(dist, 1.5));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const POINT_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Soft glowing core + smooth bokeh halo
    float core = smoothstep(0.5, 0.06, d);
    float hot = smoothstep(0.2, 0.0, d) * 0.55;
    vec3 col = mix(vColor, vec3(1.0), hot);

    gl_FragColor = vec4(col, core * vAlpha);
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

    const width = window.innerWidth || container.clientWidth;
    const height = window.innerHeight || container.clientHeight;
    const pixelRatio = Math.min(window.devicePixelRatio, 2);

    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 50);
    camera.position.set(0, 0, 7.5);

    const isMobile = window.innerWidth < 768;
    const nodeCount = isMobile ? 130 : 230;
    const spreadX = isMobile ? 7.5 : 13.5;
    const spreadY = isMobile ? 9.5 : 8.5;
    const spreadZ = 7.0;
    const linkDistance = isMobile ? 1.85 : 2.15;

    // Generate 3D constellation nodes
    const basePositions = new Float32Array(nodeCount * 3);
    const colors = new Float32Array(nodeCount * 3);
    const sizes = new Float32Array(nodeCount);
    const phases = new Float32Array(nodeCount);

    for (let i = 0; i < nodeCount; i++) {
      const i3 = i * 3;
      basePositions[i3] = (Math.random() - 0.5) * spreadX;
      basePositions[i3 + 1] = (Math.random() - 0.5) * spreadY;
      basePositions[i3 + 2] = (Math.random() - 0.5) * spreadZ - 0.5;

      const c = PALETTE[i % PALETTE.length];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;

      sizes[i] = 1.4 + Math.random() * 2.2;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const pointsGeometry = new THREE.BufferGeometry();
    pointsGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(basePositions, 3)
    );
    pointsGeometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    pointsGeometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    pointsGeometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    const uniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uScroll: { value: 0 },
    };

    const pointsMaterial = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: POINT_VERTEX_SHADER,
      fragmentShader: POINT_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    // Build static-topology neural edges between nearby nodes
    const edgePositions: number[] = [];
    const edgeColors: number[] = [];
    const maxDistSq = linkDistance * linkDistance;

    for (let i = 0; i < nodeCount; i++) {
      const ix = basePositions[i * 3];
      const iy = basePositions[i * 3 + 1];
      const iz = basePositions[i * 3 + 2];

      let linksForNode = 0;
      for (let j = i + 1; j < nodeCount && linksForNode < 3; j++) {
        const dx = ix - basePositions[j * 3];
        const dy = iy - basePositions[j * 3 + 1];
        const dz = iz - basePositions[j * 3 + 2];
        const dSq = dx * dx + dy * dy + dz * dz;

        if (dSq < maxDistSq) {
          linksForNode++;
          edgePositions.push(
            ix,
            iy,
            iz,
            basePositions[j * 3],
            basePositions[j * 3 + 1],
            basePositions[j * 3 + 2]
          );

          const fade = 1 - Math.sqrt(dSq) / linkDistance;
          const cr = (colors[i * 3] + colors[j * 3]) * 0.5 * fade;
          const cg = (colors[i * 3 + 1] + colors[j * 3 + 1]) * 0.5 * fade;
          const cb = (colors[i * 3 + 2] + colors[j * 3 + 2]) * 0.5 * fade;

          edgeColors.push(cr, cg, cb, cr, cg, cb);
        }
      }
    }

    const linesGeometry = new THREE.BufferGeometry();
    linesGeometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(edgePositions, 3)
    );
    linesGeometry.setAttribute(
      "color",
      new THREE.Float32BufferAttribute(edgeColors, 3)
    );

    const linesMaterial = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const constellation = new THREE.Group();
    constellation.add(new THREE.LineSegments(linesGeometry, linesMaterial));
    constellation.add(new THREE.Points(pointsGeometry, pointsMaterial));

    // 3D Geodesic Wireframe + Dual Orbiting Gyroscopic Rings
    const geoCore = new THREE.IcosahedronGeometry(isMobile ? 1.5 : 2.1, 1);
    const geoWire = new THREE.WireframeGeometry(geoCore);
    const geoMaterial = new THREE.LineBasicMaterial({
      color: new THREE.Color("#8f7bff"),
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const geodesicMesh = new THREE.LineSegments(geoWire, geoMaterial);

    const ring1Geo = new THREE.TorusGeometry(isMobile ? 2.1 : 2.9, 0.012, 8, 96);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ff5c9a"),
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI * 0.38;
    ring1.rotation.y = Math.PI * 0.16;

    const ring2Geo = new THREE.TorusGeometry(isMobile ? 2.55 : 3.5, 0.01, 8, 96);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ffb25c"),
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.y = Math.PI * 0.42;

    const geoGroup = new THREE.Group();
    geoGroup.add(geodesicMesh, ring1, ring2);
    geoGroup.position.set(isMobile ? 0 : 2.6, isMobile ? 0.2 : 0.1, isMobile ? -3.0 : -1.8);
    scene.add(geoGroup);
    scene.add(constellation);

    // Pointer & scroll state
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const scrollState = { target: 0, current: 0 };

    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = e.clientX / window.innerWidth - 0.5;
      pointer.targetY = e.clientY / window.innerHeight - 0.5;
    };

    const onScroll = () => {
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      scrollState.target =
        max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };

    const onResize = () => {
      const w = window.innerWidth || container.clientWidth;
      const h = window.innerHeight || container.clientHeight;
      const pr = Math.min(window.devicePixelRatio, 2);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(pr);
      renderer.setSize(w, h);
      uniforms.uPixelRatio.value = pr;
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setUseFallback(true);
    };

    let rafId = 0;
    let isHidden = document.hidden;
    const clock = new THREE.Clock();

    const animate = () => {
      if (isHidden) return;
      rafId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();
      uniforms.uTime.value = elapsed;

      pointer.x += (pointer.targetX - pointer.x) * 0.04;
      pointer.y += (pointer.targetY - pointer.y) * 0.04;
      scrollState.current += (scrollState.target - scrollState.current) * 0.06;

      uniforms.uScroll.value = scrollState.current;
      const midFade = 1 - 0.45 * Math.sin(scrollState.current * Math.PI);
      linesMaterial.opacity = 0.22 * midFade;
      geoMaterial.opacity = 0.16 * midFade;
      ring1Mat.opacity = 0.22 * midFade;
      ring2Mat.opacity = 0.16 * midFade;

      // Subtle 3D parallax + slow orbital drift
      constellation.rotation.y =
        elapsed * 0.035 + pointer.x * 0.22 + scrollState.current * 0.35;
      constellation.rotation.x =
        Math.sin(elapsed * 0.06) * 0.08 + pointer.y * 0.18;
      constellation.position.y = -scrollState.current * 0.6;

      // 3D Geodesic + Gyroscopic Ring choreography
      geodesicMesh.rotation.y = elapsed * 0.14 + scrollState.current * 1.4;
      geodesicMesh.rotation.x = elapsed * 0.09 + pointer.y * 0.3;
      ring1.rotation.z = elapsed * 0.18;
      ring2.rotation.z = -elapsed * 0.13;
      geoGroup.position.x = (isMobile ? 0 : 2.6) + pointer.x * 0.45;
      geoGroup.position.y = (isMobile ? 0.2 : 0.1) - pointer.y * 0.35 - Math.sin(scrollState.current * Math.PI) * 0.5;
      geoGroup.rotation.y = pointer.x * 0.25;

      renderer.render(scene, camera);
    };

    const onVisibilityChange = () => {
      isHidden = document.hidden;
      if (!isHidden) {
        clock.getDelta();
        animate();
      } else {
        cancelAnimationFrame(rafId);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibilityChange);
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    onScroll();
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      pointsGeometry.dispose();
      pointsMaterial.dispose();
      linesGeometry.dispose();
      linesMaterial.dispose();
      geoCore.dispose();
      geoWire.dispose();
      geoMaterial.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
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
      className="pointer-events-none fixed inset-0 h-screen w-screen overflow-hidden z-0"
    >
      {/* Subtle ambient editorial glow behind the 3D neural constellation */}
      <div
        className="absolute inset-0 opacity-45"
        style={{
          background:
            "radial-gradient(circle at 75% 22%, rgba(143,123,255,0.16) 0%, transparent 45%), radial-gradient(circle at 22% 78%, rgba(255,92,154,0.11) 0%, transparent 48%), radial-gradient(circle at 50% 50%, rgba(96,165,250,0.06) 0%, transparent 60%)",
        }}
      />
      {useFallback ? (
        <div className="orb-fallback" />
      ) : (
        <div ref={containerRef} className="w-full h-full" />
      )}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#060608] to-transparent" />
    </div>
  );
}
