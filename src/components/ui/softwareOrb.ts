import { mapSize, studioMap } from "./studioMap";
import { IcosahedronGeometry, Matrix4, Vector3 } from "three";

// Render the same displaced sphere into a depth buffer when WebGL is unavailable.
export function softwareOrb(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const size = matchMedia("(max-width: 640px)").matches ? 320 : 448;
  canvas.width = canvas.height = size;
  // Downsample the rendered surface for a soft, color-matched halo.
  const glow = document.createElement("canvas");
  glow.width = glow.height = 96;
  glow.className = "orb-bloom";
  const bloom = glow.getContext("2d");
  const studio = studioMap();
  const image = ctx.createImageData(size, size);
  const depth = new Float32Array(size * size);
  const filtered = new Float32Array(depth.length);
  const geometry = new IcosahedronGeometry(1, 54);
  const positions = geometry.getAttribute("position");
  const rotation = new Matrix4(), viewRotation = new Matrix4();
  const view = new Vector3();
  const vertices: Vector3[] = [];
  const indices: number[] = [];
  const lookup = new Map<string, number>();
  for (let i = 0; i < positions.count; i++) {
    const v = new Vector3().fromBufferAttribute(positions, i);
    const key = v.toArray().map(x => Math.round(x * 1e5)).join(",");
    if (!lookup.has(key)) {
      lookup.set(key, vertices.length);
      vertices.push(v.normalize());
    }
    indices.push(lookup.get(key)!);
  }
  geometry.dispose();
  const projected = vertices.map(() => new Vector3());
  const { sin, cos, min, max, ceil, floor, sqrt } = Math;
  const smooth = (v: number) => {
    const u = min(1, max(0, v));
    return u * u * (3 - 2 * u);
  };
  const render = (time: number, yaw: number, pitch: number) => {
    depth.fill(-2);
    image.data.fill(0);
    rotation.makeRotationX(pitch).multiply(viewRotation.makeRotationY(yaw));
    for (let i = 0; i < vertices.length; i++) {
      const p = vertices[i];
      const a = p.x * 4 + time * .55, b = p.y * 4 - time * .42, c = p.z * 4 + time * .36;
      const x = a + .8 * sin(c + time * .3);
      const y = b + .8 * sin(a + time * .3);
      const z = c + .8 * sin(b + time * .3);
      const radius = 1 + .068 * (sin(x)*cos(y) + sin(y)*cos(z) + sin(z)*cos(x))
        + .017 * (sin(x*2.4 + sin(y)) + sin(y*2.4 + sin(z)) + sin(z*2.4 + sin(x)))
        + .009 * sin(4*x + y) * cos(4*z - time);
      view.copy(p).applyMatrix4(rotation).multiplyScalar(radius * size / 2.4);
      projected[i].set(size/2 + view.x, size/2 - view.y, view.z);
    }
    // Interpolate depth over each projected triangle, keeping the nearest surface.
    for (let i = 0; i < indices.length; i += 3) {
      const a = projected[indices[i]], b = projected[indices[i+1]], c = projected[indices[i+2]];
      const bx = b.x-a.x, by = b.y-a.y, cx = c.x-a.x, cy = c.y-a.y;
      const det = bx*cy - by*cx;
      if (det >= 0) continue;
      const left = max(2,ceil(min(a.x,b.x,c.x))), right = min(size-3,floor(max(a.x,b.x,c.x)));
      const bottom = min(size-3,floor(max(a.y,b.y,c.y)));
      for (let y = max(2,ceil(min(a.y,b.y,c.y))); y <= bottom; y++) {
        for (let x = left; x <= right; x++) {
          const u = ((x-a.x)*cy - (y-a.y)*cx)/det;
          const v = ((y-a.y)*bx - (x-a.x)*by)/det;
          if (u < 0 || v < 0 || u+v > 1) continue;
          const j = y*size+x;
          depth[j] = max(depth[j], a.z + u*(b.z-a.z) + v*(c.z-a.z));
        }
      }
    }
    // Smooth the triangle boundaries before differentiating the depth field.
    // Keep silhouette pixels untouched so the background cannot bleed into the glass.
    for (const stride of [1, size]) {
      const src = stride === 1 ? depth : filtered;
      const dst = stride === 1 ? filtered : depth;
      for (let j = 0; j < src.length; j++) {
        const center = src[j];
        dst[j] = center;
        if (center < 0 || src[j-2*stride] < 0 || src[j+2*stride] < 0) continue;
        dst[j] = (src[j-2*stride]+src[j+2*stride] +
          4*(src[j-stride]+src[j+stride]) + 6*center) / 16;
      }
    }
    // Screen-space normals and reflected light match the fragment shader.
    for (let j = 0; j < depth.length; j++) {
      if (depth[j] === -2) continue;
      // Average surface slopes across neighboring facets for continuous reflections.
      const dx = (depth[j-2] + 2*depth[j-1] - 2*depth[j+1] - depth[j+2]) / 8;
      const dy = (depth[j+2*size] + 2*depth[j+size] - 2*depth[j-size] - depth[j-2*size]) / 8;
      const nz = 1/sqrt(1+dx*dx+dy*dy);
      const rx = 2*dx*nz*nz, ry = 2*dy*nz*nz, rz = 2*nz*nz-1;
      const h = (.52*(size/2-floor(j/size)) + .30*(j%size-size/2))*2.4/size + .31*ry + .18*rx;
      const blue = smooth((h+.32)/.5), pink = smooth((h-.16)/.34), gold = smooth((h-.49)/.31);
      const u = min(mapSize-1, floor((dx*nz+1)*mapSize*.5));
      const v = min(mapSize-1, floor((dy*nz+1)*mapSize*.5));
      const offset = 4*(v*mapSize+u);
      const transmission = 255*(.48+.52*Math.abs(rz));
      const red = ((.025+.255*blue)*(1-pink)+.98*pink)*(1-gold)+gold;
      const green = ((.014+.136*blue)*(1-pink)+.11*pink)*(1-gold)+.70*gold;
      const violet = ((.09+.82*blue)*(1-pink)+.48*pink)*(1-gold)+.28*gold;
      image.data[4*j] = transmission*red + studio[offset];
      image.data[4*j+1] = transmission*green + studio[offset+1];
      image.data[4*j+2] = transmission*violet + studio[offset+2];
      image.data[4*j+3] = 255;
    }
    ctx.putImageData(image, 0, 0);
    bloom?.drawImage(canvas, 0, 0, 96, 96);
  };
  return { render, glow };
}
