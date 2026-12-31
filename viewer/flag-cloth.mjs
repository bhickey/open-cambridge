// One double-sided, indexed sheet per flag. The hoist is a line, not a
// pivot: every point along the pole or diagonal bracket stays attached.
import * as T from "three";

const materials = new Map();

// Local artwork travels with the UV grid. Use the same colours and small
// emblems as the individual drawings, without separate floating decals.
function ink(pattern, u, v) {
  if (pattern === "hospital") {
    const r = Math.hypot((u - .462) * 1.82, v - .397);
    return r > .149 && r < .203 ? 0x79312e : 0xf2efe1;
  }
  if (pattern === "post") return Math.hypot((u - .365) * 1.74, v - .51) < .164 ? 0xa09e94 : 0x252629;
  if (pattern === "college") {
    if (v > .24 && v < .66 && u > .39 && u < .71 - .72 * Math.abs(v - .45)) return 0xd2ad66;
    return 0xb91631;
  }
  if (pattern === "pennant") {
    const inset = Math.min(v, 1 - v) * (1 - u);
    return u > .084 && inset > .076 ? 0xeceadc : 0xbb2336;
  }
  const cream = 0xf2eee4;
  if (u >= .4 || v >= 7 / 13) return Math.floor(v * 13) % 2 ? cream : 0xaa303d;
  // Five rows of six stars alternating with four rows of five.
  const row = Math.round(v * 13 / .7);
  if (row > 0 && row < 10) {
    const offset = row % 2 ? .5 : 1, col = Math.round(u * 15 - offset);
    if (col >= 0 && col < (row % 2 ? 6 : 5)) {
      const x = (u - (col + offset) / 15) * 1.75, y = v - row * .7 / 13;
      const theta = Math.acos(Math.cos(5 * Math.atan2(x, -y))) / 5;
      if (Math.hypot(x, y) * Math.cos(Math.PI * .4 - theta) < .0078) return cream;
    }
  }
  return 0x27395f;
}

function fabric(pattern) {
  if (materials.has(pattern)) return materials.get(pattern);
  const material = new T.MeshLambertMaterial({ side: T.DoubleSide });
  if (typeof pattern === "number") material.color.setHex(pattern);
  else {
    const w = pattern === "us" ? 480 : 192, h = pattern === "us" ? 260 : 128;
    const data = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = ink(pattern, (x + .5) / w, 1 - (y + .5) / h), i = 4 * (y * w + x);
      data[i] = c >> 16;
      data[i + 1] = c >> 8;
      data[i + 2] = c;
      data[i + 3] = 255;
    }
    const map = material.map = new T.DataTexture(data, w, h);
    map.colorSpace = T.SRGBColorSpace;
    map.magFilter = T.LinearFilter;
    map.minFilter = T.LinearMipmapLinearFilter;
    map.generateMipmaps = true;
    map.needsUpdate = true;
  }
  material.userData.shared = true;
  materials.set(pattern, material);
  return material;
}

// Inextensible strips. Integrate unit tangents rather than stretching a
// plane with a sine offset. Wind lifts the free edge against gravity. A
// slower gust passes across nearby poles, with quicker waves travelling
// away from each hoist. East is +X, north is -Z. Wind is in m/s.
export function poseCloth(geometry, a, b, fly, taper, time, { wind, from, gust = 1.5 }) {
  const p = geometry.attributes.position;
  const { widthSegments: cols, heightSegments: rows } = geometry.parameters;
  // The terrain pass lifts the indexed grid to its building datum once.
  const top = p.getY(0), mast = typeof fly === "number";
  const length = mast ? fly : fly.length();
  const phase = a.x * .014 + a.z * .009;
  const surge = .45 * Math.sin(time * 1.37 - phase) + .25 * Math.sin(time * 2.3 - phase * 1.6);
  const lift = 1 - Math.exp(-.37 * wind * (1 + (gust - 1) * surge));
  const angle = from * Math.PI / 180 + lift * (.14 * Math.sin(time * 1.03 - phase) + .07 * Math.sin(2.37 * time));
  const east = -Math.sin(angle), south = Math.cos(angle);
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
  // For a sloping boom the cloth hangs from its upper hem; only wind
  // across the hem can blow the tail out to the side.
  const across = mast ? 1 : Math.hypot(dx, dz);
  const rx = mast ? -south : -dz / across, rz = mast ? east : dx / across;
  const push = mast ? 0 : (east * rx + south * rz) * lift;
  const clock = (wind ? time : 0) * 7.8 / Math.sqrt(length / 5) + phase + a.y * .29;
  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    let x = a.x + v * dx, y = top + v * dy, z = a.z + v * dz;
    const first = j * (cols + 1);
    p.setXYZ(first, x, y, z);
    // Each row of a pennant converges on the same tip.
    const trim = (.5 - v) * (1 - taper);
    const fx = (mast ? east : fly.x / length) + trim * dx / length;
    const fy = (mast ? 0 : fly.y / length) + trim * dy / length;
    const fz = (mast ? south : fly.z / length) + trim * dz / length;
    const step = length * Math.sqrt(fx * fx + fy * fy + fz * fz) / cols;
    for (let i = 1; i <= cols; i++) {
      const u = (i - .5) / cols;
      const wave = clock - 9.8 * u + (v - .5) * 1.32 * taper;
      const fold = Math.sin(wave) + .32 * Math.sin(1.72 * wave - .93 * u);
      const side = push * .38 * u + (.08 + .52 * lift) * (.27 + .73 * u) * fold;
      const down = mast ? (1 - lift) * (.36 + 2.43 * u) + .125 * lift * Math.cos(wave * .8) : 0;
      const vx = fx + rx * side, vy = fy - down, vz = fz + rz * side;
      const scale = step / Math.sqrt(vx * vx + vy * vy + vz * vz);
      x += vx * scale;
      y += vy * scale;
      z += vz * scale;
      p.setXYZ(first + i, x, y, z);
    }
  }
  p.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  if (geometry.boundingBox) geometry.computeBoundingBox();
}

// Arguments are local feet, as for the rest of the façade. A numeric
// second point means a vertical hoist; a vector fly hangs from a rail.
export function addFlag(group, f, top, bottom, fly, pattern = "us", taper = 1) {
  const { X, Y, u, v, base = 0, row, mobile } = f;
  const point = ([x, h, z]) => new T.Vector3(X + u * x + v * z, base + h, -Y - v * x + u * z);
  const a = point(top), b = typeof bottom === "number" ? a.clone().setY(a.y - bottom) : point(bottom);
  const mast = typeof fly === "number";
  const drape = mast ? fly : point(fly).sub(point([0, 0, 0]));
  const geometry = new T.PlaneGeometry(1, 1, mobile ? 12 : 20, mobile ? 6 : 10);
  geometry.attributes.position.setUsage(T.DynamicDrawUsage).setY(0, a.y);
  geometry.attributes.normal.setUsage(T.DynamicDrawUsage);
  const flag = new T.Mesh(geometry, fabric(pattern));
  flag.name = "District flag cloth";
  if (row != null) flag.userData.rows = new Uint32Array(geometry.index.count / 3).fill(row);
  // Walk caches the block's shadow map. Casting animated folds into
  // it would leave their old silhouette floating on the wall.
  flag.receiveShadow = true;
  group.add(flag);
  const pose = (time, weather) => poseCloth(geometry, a, b, drape, taper, time, weather);
  pose(0, { wind: 4, from: 100 });
  let slack = false;
  (group.userData.flags ??= []).push((frustum, camera, time, weather) => {
    const sphere = geometry.boundingSphere;
    if (sphere.center.distanceToSquared(camera.position) > (mobile ? 365 : 560) ** 2 || !frustum.intersectsSphere(sphere)) return false;
    if (slack && !weather.wind) return false;
    slack = !weather.wind;
    pose(time, weather);
    return true;
  });
  return flag;
}
