// Church, connecting arcade and parish hall share one City solid.
// See walk/holy-trinity.md for the two Brattle parcels and sight lines.
import {
  at, centres, pair, offset, panel, light, doorway, stair, grade,
  arched, archTrim, arc, rail, stroke, porticoColumn,
} from "./neighborhood-harvard-joinery.mjs";

const masonry = 0xe1d9cc,
  cut = 0xc5b9a6,
  stone = 0xd5caba,
  trim = 0xeee9dc,
  dark = 0x3a3834,
  roof = 0x697373,
  iron = 0x333c41;

export const trinity = {
  id: "268-1",
  name: "Holy Trinity Armenian Church",
  sourceHeight: 93,
  sourcePeak: 88.08,
  sourceDate: "2010-04-14",
  sourceParcels: "[[3345,97.3115],[12021,2.6885]]",
  tone: masonry,
  kind: "painted brick",
  use: "civic",
  bearing: 160.04,
  frontWidth: 25.83,
  blank: true,
  upper: true,
  section: true,
  seams: true,
  roof,
  floors: 1,
};

function cross(p, x, y, z, scale = 1) {
  const q = offset(p, x, y, z);
  q.column(0, -0.37, 0, 0.57 * scale, 0.72 * scale, iron);
  q.column(0, 0.31, 0, 0.36 * scale, 0.32 * scale, trim);
  q.box(0, 0, 0, 0.21 * scale, 4.43 * scale, 0.22 * scale, iron);
  q.box(0, 2.87 * scale, 0, 2.87 * scale, 0.21 * scale, 0.21 * scale, iron);
  for (const d of pair) {
    q.box(d * 1.36 * scale, 2.68 * scale, 0, 0.27 * scale, 0.59 * scale, 0.34 * scale, cut);
  }
  q.box(0, 4.31 * scale, 0, 0.47 * scale, 0.18 * scale, 0.33 * scale, cut);
}

// The cone has sixteen distinct roof triangles. Run the dark seams
// up the unequal pitches and keep the cross at their shared summit.
function lantern(f, p) {
  let apex;
  for (const tri of f.roof ?? []) {
    if (!tri.some(point => point[2] > 87)) continue;
    const local = tri.map(([x, y, h]) =>
      [(x - f.X) * f.u + (y - f.Y) * f.v, h, (x - f.X) * f.v - (y - f.Y) * f.u]);
    const [tip, a, b] = local.sort((a, b) => b[1] - a[1]);
    apex = tip;
    const at = (k, lift) => [a[0] + k * (b[0] - a[0]), a[1] + lift, a[2] + k * (b[2] - a[2])];
    const high = lift => [tip[0], tip[1] + lift, tip[2]];
    p.form([at(0, 0.08), at(1, 0.08), high(0.08)], 0, 0x74857e, "plan");
    for (const t of [0, 0.5])
      p.form([at(t, 0.15), at(t + 0.03, 0.15), high(0.15)], 0, 0x354341, "plan");
    const angle = Math.atan2(a[2] - b[2], b[0] - a[0]);
    p.box((a[0] + b[0]) / 2, a[1] - 0.57, (a[2] + b[2]) / 2,
      Math.hypot(b[0] - a[0], b[2] - a[2]) + 0.22, 0.63, 0.94, 0x383838, 0, angle);
  }
  if (apex) cross(p, ...apex);
}

// A tall rectangular lower light, a pale spandrel and an arched head
// with the rounded inner muntin visible from Sparks Street.
function windowHead(f, p, x, y, w, h, drum = false) {
  const r = w / 2, head = y + h - r;
  const glass = drum ? 0x67717a : 0x474b4f;
  arched(p, x, head, 0.13, r + 0.12, r + 0.12, y - 0.08, dark);
  arched(p, x, head, 0.17, r, r, y, glass);
  archTrim(p, x, head, 0.22, r + 0.12, r + 0.12, drum ? 0.43 : 0.72, cut);
  p.box(x, y - 0.24, 0.19, w + 0.49, 0.27, 0.58, stone);
  for (const d of pair) {
    panel(p, x + d * r, y, 0.22, 0.12, head - y, drum ? iron : trim);
    if (!drum) p.box(x + d * (r + 0.48), head - 0.28, 0.23, 0.91, 0.46, 0.54, cut);
  }
  for (let i = 1; i < 4; i++)
    panel(p, x, y + (head - y) * i / 4, 0.236, w, 0.112, drum ? iron : trim);
  if (drum || !f.fine) return;
  for (const d of pair) panel(p, x + d * r / 2, y, 0.249, 0.091, head - y, trim);
  archTrim(p, x, head, 0.251, r * 0.48, r * 0.62, 0.107, trim);
  archTrim(p, x, head, 0.24, r - 0.12, r - 0.12, 0.102, trim);
  for (let j = 1; j < 6; j++) {
    const a = j * Math.PI / 6;
    stroke(p, x + r * 0.51 * Math.cos(a), head + r * 0.64 * Math.sin(a),
      x + r * 0.96 * Math.cos(a), head + r * 0.96 * Math.sin(a), 0.253, 0.064, trim);
  }
}

function gutter(p, x, h, foot = 0) {
  p.box(x, foot, 0.27, 0.28, h - foot - 0.78, 0.28, stone);
  for (let y = foot + 1.72; y < h - 1; y += 6.45)
    p.box(x, y, 0.28, 0.41, 0.14, 0.43, trim);
  p.box(x, h - 2.42, 0.27, 0.55, 0.72, 0.56, trim);
}

function cornice(p, w, h, top = roof) {
  p.box(w / 2, h - 1.27, 0.15, w + 0.15, 0.38, 0.46, cut);
  p.box(w / 2, h - 0.89, 0.19, w + 0.24, 0.59, 0.63, stone);
  p.box(w / 2, h - 0.31, 0.22, w + 0.36, 0.36, 0.89, top);
}

// A real depth to the entrance arch. The intrados and spandrel share
// each chord. Neither a painted arch nor a full box closes the entrance.
function vault(p, x, y, r, rise, top, depth, c) {
  const ring = arc(x, y, r, rise, 16);
  for (let i = 1; i < ring.length; i++) {
    const [a, h] = ring[i - 1], [b, k] = ring[i];
    p.form([[a, h], [b, k], [b, top], [a, top]], 0.05, c);
    p.form([[a, h, 0.05], [b, k, 0.05], [b, k, -depth], [a, h, -depth]], 0, stone, "plan");
  }
  archTrim(p, x, y, 0.14, r, rise, r > 4 ? 0.94 : 0.17, c);
}

function archedDoor(p, f, x, y, w, h, color, double = false) {
  const head = y + h, r = w / 2;
  doorway(p, f, x, y, w, h, color, trim, double ? 2 : 1);
  arched(p, x, head, 0.39, r, r, head, 0x242b2b);
  archTrim(p, x, head, 0.414, r, r, 0.24, trim);
  p.box(x, head - 0.13, 0.361, w + 0.6, 0.19, 0.25, trim);
  const n = double ? 2 : 1;
  for (const a of centres(n, x, w / n)) {
    panel(p, a, y + h * 0.5, 0.421, w / n - 0.59, h * 0.41, 0x283133);
    if (f.fine) {
      for (const d of pair) panel(p, a + d * w / n / 6, y + h * 0.5, 0.444, 0.069, h * 0.41, color);
      for (const k of [0.63, 0.77]) panel(p, a, y + h * k, 0.452, w / n - 0.59, 0.075, color);
    }
  }
  if (!f.fine) return;
  for (const a of centres(5, 0, w / 6)) panel(p, x + a, head, 0.439, 0.081, Math.sqrt(r * r - a * a), trim);
  for (const t of [0.29, 0.64])
    panel(p, x, head + r * t, 0.45, 2 * r * Math.sqrt(1 - t * t), 0.09, trim);
}

function mainFront(f, p) {
  const w = f.w, x = w / 2, depth = 4.57;
  f.recess = depth;
  const h = Math.max(0.81, grade(f, x, 6.6) + 2.81);
  const back = offset(p, x, 0, -depth);
  p.box(x, -4.7, -depth / 2, w - 0.51, h + 4.7, depth + 0.28, cut);
  // Brattle is more than three feet below this model’s datum.
  // Give the shared stair its own local grade so no tall riser remains.
  const foot = (f.rise?.(x, 6.93) ?? 0) + 0.34;
  const steps = { ...f, rise: () => 0 };
  stair(steps, offset(p, 0, foot, 0), x, h - foot, w - 1.24, 6.93, true, 0xb8ad9c);
  for (const d of pair) {
    const a = x + d * (x - 1.29);
    p.box(a, -4.11, -depth / 2, 2.64, 38.01, depth + 0.39, stone);
    p.box(a, 0.53, 0.32, 3.19, 1.73, 0.63, cut);
    p.box(a, 22.39, 0.29, 3.08, 1.09, 0.71, trim);
    p.box(a, 23.37, 0.24, 3.37, 0.36, 0.97, cut);
    gutter(p, a + d * 1.17, 33.97, -3.51);
    rail(p, d < 0 ? 0 : w, 33.9, 12.57, 39.79, 0.32, 0.52, 0.77, trim);
  }
  vault(p, x, 23.32, x - 2.55, 10.16, 33.9, depth, stone);
  p.form([[0, 33.89], [12.57, 39.79], [w, 33.89]], 0.053, stone);
  cross(p, 12.57, 39.79, 0, 0.69);
  for (const [i, a] of centres(3, 0, 5.41).entries()) {
    archedDoor(back, f, a, h, i === 1 ? 5.06 : 3.46, 7.87, 0x4d3731, i === 1);
    windowHead(f, back, a, 14.76, i === 1 ? 4.12 : 3.35, i === 1 ? 11.75 : 10.56);
  }
  for (const d of pair) {
    const q = offset(p, x + d * 3.77, 0, 0, Math.PI / 2);
    const foot = f.rise?.(x + d * 3.77, 6.9) ?? 0;
    rail(q, -6.95, foot + 3.9, 0, h + 3.24, 0, 0.123, 0.15, 0xb3b4b1);
    for (const k of [0.13, 0.87])
      q.box(-6.95 * k, h * (1 - k) + foot * k, 0, 0.146, 3.31 + k * 0.59, 0.15, 0xb3b4b1);
  }
  p.apron?.([[x - 7.8, 6.52], [x + 7.8, 6.52], [x + 7.8, 74.77], [x - 7.8, 74.77]], 0xc3bcae);
  if (f.dist < 302) courtyardWalks(p);
  lantern(f, p);
}

// The side walk bows away from the projecting transept, turns toward
// the parish hall and meets the approach from Sparks Street.
function courtyardWalks(p) {
  const strip = (points, w) => {
    const left = [], right = [];
    for (const [i, [x, z]] of points.entries()) {
      const [a, b] = points[Math.max(0, i - 1)], [u, v] = points[Math.min(i + 1, points.length - 1)];
      const k = w / (2 * Math.hypot(u - a, v - b));
      const dx = (v - b) * k, dz = (a - u) * k;
      left.push([x + dx, z + dz]);
      right.unshift([x - dx, z - dz]);
    }
    p.apron?.([...left, ...right], 0xccc5b9);
  };
  strip([[20.64, 12.34], [40.3, 10.94], [52.7, 4.83], [59.2, -5.88],
    [60.44, -29.8], [65.53, -53.7], [65.8, -79.6], [63.49, -96.1], [62.27, -109.56]], 5.33);
  strip([[61.84, -114.96], [60.27, -130.5], [55.27, -153.9],
    [48.83, -167.12], [38.34, -181.01]], 5.56);
  strip([[55.12, -153.67], [35.5, -154.68], [22.38, -152.2], [15.3, -148.19]], 5.24);
}

function smallDoor(f, p, x, y) {
  const w = 3.37, r = 1.76, h = y + 6.89;
  p.box(x, y - 0.09, 0.194, 3.79, 7.33, 0.32, dark);
  p.box(x, y, 0.364, w, 6.97, 0.19, 0x67392a);
  for (let j = 0; j < 3; j++)
    panel(p, x, y + 0.88 + 1.93 * j, 0.469, j === 2 ? 1.56 : 2.3, 1.13, 0x20242b);
  arched(p, x, h, 0.412, r, r, h, 0x23262c);
  archTrim(p, x, h, 0.45, r, r, 0.33, 0x664235);
  for (const a of centres(5, 0, 0.52)) panel(p, x + a, h, 0.47, 0.066, Math.sqrt(r * r - a * a), cut);
  for (const a of [0.58, 1.13]) panel(p, x, h + a, 0.49, 2 * Math.sqrt(r * r - a * a), 0.082, cut);
  for (const d of pair) {
    rail(p, x + d * 3, h + 1.59, x, h + 3.19, 0.54, 0.36, 1.43, trim);
    p.box(x + d * 2.63, h, 0.53, 0.71, 1.61, 1.29, trim);
    p.box(x + d * 2.61, h - 0.89, 0.49, 0.36, 0.93, 0.74, cut);
  }
  archTrim(p, x, h, 1.12, 2.26, 2.32, 0.68, trim);
  p.box(x + 1.38, y + 3.1, 0.56, 0.12, 0.58, 0.19, dark);
}

function splitLight(p, f, x, y, w, h, top) {
  light(f, p, x, y, w, h, stone, 3, 5, 1);
  p.box(x, y + h, 0.15, w + 0.14, 1.54, 0.23, trim);
  windowHead(f, p, x, y + h + 1.54, w, top - y - h - 1.54);
}

function transept(f, p, tall) {
  const { w, h } = f, x = w / 2;
  if (tall) {
    for (const [i, a] of centres(3, x, 6.17).entries()) {
      light(f, p, a, 3.23, 4.61, 9.6, stone, 3, 6, 1);
      windowHead(f, p, a, 15.72, 4.67, i === 1 ? 18.63 : 16.44);
    }
    for (const d of pair) {
      rail(p, x + d * x, h, x, 49.24, 0.21, 0.77, 0.78, stone);
      gutter(p, x + d * (x - 1.3), h, -2.43);
    }
  } else {
    const courtyard = w > 31.5 && at(f, 70);
    const axis = courtyard ? 11.69 : x;
    for (const a of centres(3, axis, 7.16)) splitLight(p, f, a, 2.96, 3.61, 7.94, 20.89);
    for (const a of [1.91, w - 2.13]) gutter(p, a, h, -1.83);
    if (courtyard) {
      const a = 25.63;
      smallDoor(f, p, a, -0.73);
      light(f, p, a, 13.32, 2.19, 3.79, cut, 1, 3, 1);
      p.apron?.([[a - 2.83, 0], [a + 2.83, 0], [a + 2.83, 37.15], [a - 2.83, 37.15]], 0xd2ccc1);
      p.box(14.18, 0.46, 12.11, 6.88, 0.52, 1.89, stone);
      for (const d of pair) p.box(14.18 + d * 2.39, -1.91, 12.11, 0.81, 2.41, 1.22, cut);
    }
  }
  cornice(p, w, h);
}

function arcade(f, p) {
  const { w, h } = f;
  const depth = 5.76, span = w / 5;
  f.recess = depth;
  const back = offset(p, 0, 0, -depth);
  p.box(w / 2, -1.14, -depth / 2, w, 1.91, depth + 0.57, stone);
  for (const a of [0.14, w - 0.14])
    p.box(a, 0.69, -depth / 2, 0.38, 10.06, depth + 0.1, masonry);
  p.box(w / 2, 13.79, -depth / 2, w, h - 13.79, depth, masonry);
  for (const a of centres(5, w / 2, span)) {
    vault(p, a, 10.21, span / 2 - 0.39, 2.16, 13.8, depth, trim);
    light(f, back, a, 4.31, 2.19, 5.4, stone, 2, 5, 1);
  }
  for (const a of centres(6, w / 2, span)) {
    p.box(a, 10.24, -depth / 2, 0.82, 3.58, depth + 0.12, trim);
    p.box(a, 0.67, -0.36, 0.69, 9.62, 0.72, trim);
    p.box(a, 0.66, -0.36, 0.86, 0.45, 0.85, stone);
    p.box(a, 9.97, -0.36, 0.91, 0.34, 0.94, trim);
  }
  p.box(w / 2, h - 0.54, 0.11, w, 0.59, 0.74, dark);
  p.apron?.([[0, 0], [w, 0], [w, 6.8], [0, 6.8]], 0xbdb5a9);
}

// The projecting 21.8-foot face points toward Sparks Street. The
// much longer wall behind the church has no second formal portico.
function hall(f, p) {
  const w = f.w, x = w / 2, depth = 6.54, y = Math.max(1.68, grade(f, x, 3.4) + 1.98);
  f.recess = depth;
  const q = offset(p, x, 0, -depth);
  p.box(x, -0.68, -depth / 2, w + 0.31, y + 0.68, depth + 0.58, cut);
  stair(f, p, x, y, w + 0.47, 3.71, false);
  for (const [i, a] of centres(3, 0, 6.43).entries())
    archedDoor(q, f, a, y, i === 1 ? 5.39 : 3.61, 8.14, trim, i === 1);
  for (const a of [0.84, 6.24, w - 6.24, w - 0.84])
    porticoColumn(p, f, a, y, -0.64, 1.03, 17.54 - y, trim);
  for (const [low, rise, d, c] of [
    [17.51, 0.51, 6.87, stone], [17.98, 2.62, 7.11, trim], [20.57, 0.66, 7.34, cut],
  ]) p.box(x, low, -3.19, w + d - 6.49, rise, d, c);
  p.form([[0, 21.17], [11.32, 24.09], [w, 21.17]], 0.08, stone);
  for (const d of pair) {
    rail(p, d < 0 ? 0 : w, 21.22, 11.32, 24.09, 0.19, 0.52, 0.72, trim);
    rail(p, d < 0 ? 0 : w, 21.46, 11.32, 24.33, 0.21, 0.21, 0.82, roof);
    const railPen = offset(p, x + d * 4.67, 0, 0, Math.PI / 2);
    rail(railPen, -3.78, y + 1.43, 0, y + 3.26, 0, 0.12, 0.16, cut);
    for (const t of [0.18, 0.92]) railPen.box(-3.78 * t, y - t * 1.86, 0, 0.11, 3.29, 0.12, cut);
  }
  p.box(11.32, 21.27, 0.22, 1.8, 1.92, 0.22, trim);
  for (let k = 0; k < 6; k++) panel(p, 11.32, 21.39 + k * 0.29, 0.36, 1.47, 0.14, dark);
  p.apron?.([[x - 11.58, 3.31], [x + 11.58, 3.31], [x + 11.58, 44.41], [x - 11.58, 44.41]], 0xcec8bd);
  p.apron?.([[-3.26, 17.54], [0, 17.54], [0, 24.74], [-3.26, 24.74]], 0xcec8bd);
  if (!f.fine) return;
  for (let j = 1; j < 11; j++)
    p.apron?.([[x - 11.38, 3.3 + j * 3.61], [x + 11.38, 3.3 + j * 3.61],
      [x + 11.38, 3.38 + j * 3.61], [x - 11.38, 3.38 + j * 3.61]], 0xb2afa6, 1);
}

function hallWindows(f, p) {
  const { w, h } = f;
  const n = w > 18 && w < 22 ? 3 : Math.max(1, Math.round(w / 9.84));
  const sill = Math.max(2.77, grade(f) + 2.93);
  for (const a of centres(n, w / 2, w / (n + 0.18))) {
    light(f, p, a, sill, Math.min(4.37, 0.56 * w / n), 8.44, trim, 3, 6, 1);
    p.box(a, sill + 8.47, 0.11, Math.min(4.69, 0.57 * w / n), 0.46, 0.46, stone);
  }
  p.box(w / 2, h - 0.49, 0.16, w + 0.19, 0.56, 0.63, dark);
}

export function drawTrinity(f, p) {
  const { base, w, h } = f;
  if (base > 44) {
    windowHead(f, p, w / 2, 51.52 - base, Math.min(3.91, w - 1.3), 12.88, true);
    p.box(w / 2, 49.91 - base, 0.15, w + 0.12, 0.79, 0.87, cut);
    p.box(w / 2, h - 1.17, 0.18, w + 0.17, 0.69, 0.67, stone);
    return;
  }
  if (base) return;
  if (f.front) return mainFront(f, p);
  if (at(f, 69, 1) && Math.abs(w - 21.8) < 0.1) return hall(f, p);
  if (at(f, 69.57, 1) && Math.abs(w - 25.18) < 0.1) return arcade(f, p);
  if (Math.abs(h - 21.2) < 0.15 && (Math.abs(w - 6.71) < 0.06 || Math.abs(w - 6.37) < 0.06)) {
    f.omit = true;
    return;
  }
  // A shallow foundation return covers the terrain skirt on the low
  // Brattle corner. A coplanar panel flickers against the skirt there.
  p.box(w / 2, -4.34, 0.125, w + 0.095, 4.74, 0.52, 0xbab2a3);
  if ((at(f, 70) || at(f, 250)) && w > 30 && w < 35 && h > 27) return transept(f, p, h > 36);
  if (w > 7 && h > 13.5) return hallWindows(f, p);
}
