/** View-space studio reflections shared by the GPU and canvas renderers.
 * Index by the surface normal, so light panels bend around every ripple.
 */
export const mapSize = 512;

export function studioMap() {
  const pixels = new Uint8ClampedArray(mapSize * mapSize * 4);
  const { abs, sqrt, max, exp } = Math;
  const bell = (d: number) => exp(-d*d);
  for (let i = 0; i < pixels.length / 4; i++) {
    const x = 2 * ((i % mapSize + .5) / mapSize) - 1;
    const y = 2 * ((Math.floor(i / mapSize) + .5) / mapSize) - 1;
    const z = sqrt(max(0, 1-x*x-y*y));
    const rx = 2*x*z, ry = 2*y*z, rz = 2*z*z-1;
    // Long softbox above the sphere, a narrow strip to the left and a warm kicker.
    const top = ry - .22*rx - .74;
    const key = bell((rz-.34)/.58) * (.95*bell(top/.052) + .26*bell(top/.17));
    const strip = bell((ry-.14)/.55) * bell((rx+.91-.18*ry)/.057) * max(0, .65+rz);
    const warm = max(0,.76*rx+.58*ry-.29*rz)**22;
    const floor = max(0,-.94*ry-.34*rz)**9;
    // A colored secondary reflection just inside the glass boundary.
    const fresnel = (1-z)**4;
    const inner = bell((z-.34-.09*x)/.072);
    const cool = .55*inner*max(0,.5-y) + .82*strip;
    const rose = .52*inner*max(0,.55+y);
    const edge = fresnel * (.32+.51*abs(x+.35*y));
    pixels[4*i] = 255*(key + .44*cool + .94*warm + rose + .14*floor + .78*edge);
    pixels[4*i+1] = 255*(key + .83*cool + .64*warm + .36*rose + .39*floor + .89*edge);
    pixels[4*i+2] = 255*(key + cool + .26*warm + .78*rose + .76*floor + edge);
    pixels[4*i+3] = 255;
  }
  return new Uint8Array(pixels.buffer);
}
