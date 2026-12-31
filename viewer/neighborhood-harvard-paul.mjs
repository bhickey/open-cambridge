// St. Paul’s on Bow Street. The bell tower is already part of E-3.
// Cut only the rendered walls, keeping the ragged roof joins and the
// survey's broken-up lantern. Frame heights below use the mesh datum.
import { arcade } from "./shopfronts/arcade.mjs";
import { at, offset, panel, stair, disk, stroke, rail, archTrim, arc, arched, roundHead } from "./neighborhood-harvard-joinery.mjs";

const clay = 0x986052, umber = 0x704239, dark = 0x4f302b, relief = 0xb87962;
const sandstone = 0xb58a68, limestone = 0xd9bd8e;
const bronze = 0x464137, black = 0x292b30, copper = 0x60756c, gilding = 0xf5ce6d;
const tau = 2 * Math.PI;
const distant = (f) => f.dist > (f.mobile ? 195 : 308);

export const parish = {
  16653: {
    id: "439-6", name: "St. Paul’s Parish", tone: clay, kind: "brick", use: "civic",
    bearing: 25.39, frontWidth: 37.16, upper: true, section: true, blank: true,
    floors: 1, minH: 2, minW: 1.15, roof: 0x797c72,
    // The 2010 rear wall sits 20 ft in from the edge of the 2026 footprint.
    groundInset: 24,
    sourceDate: "2010-04-14", sourcePeak: 162.729, sourceHeight: 162.7,
    // The ungraded Circuit has its own treatment of these faces.
    requiresTerrain: true,
  },
};

function ring(p, x, h, z, r, width, color, n = 24) {
  for (let i = 0; i < n; i++) {
    const a = tau * i / n, b = tau * (i + 1) / n;
    const point = (t, d) => [x + d * Math.cos(t), h + d * Math.sin(t)];
    p.form([point(a, r), point(b, r), point(b, r - width), point(a, r - width)], z, color);
  }
}

// The dark Roman dial is open metalwork over radial brick courses.
// The hands are fixed to the pose in Donisan's 2009 photograph.
function clock(f, p, x) {
  const h = 82.6;
  if (distant(f)) {
    disk(p, x, h, 0.12, 4.24, black, 16);
    disk(p, x, h, 0.17, 3.82, 0x985940, 16);
    ring(p, x, h, 0.24, 2.24, 0.21, black, 16);
  } else {
    disk(p, x, h, 0.12, 4.29, 0x9e6045);
    ring(p, x, h, 0.17, 4.43, 0.26, umber);
    ring(p, x, h, 0.25, 4.16, 0.26, black);
    ring(p, x, h, 0.24, 3.67, 0.12, black);
    ring(p, x, h, 0.23, 2.25, 0.18, black);
    disk(p, x, h, 0.31, 0.94, bronze, 16);
    const hours = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
    for (let i = 0; i < 12; i++) {
      const a = tau * i / 12, u = Math.cos(a), v = Math.sin(a);
      const line = (s, t, S, T, z, w, c) =>
        stroke(p, x + u * s + v * t, h - v * s + u * t, x + u * S + v * T, h - v * S + u * T, z, w, c);
      const text = hours[i], pitch = 1.16 / Math.max(3, text.length);
      for (let k = 0; k < text.length; k++) {
        const s = pitch * (k - (text.length - 1) / 2), c = text[k];
        if (c === "I") line(s, 2.32, s, 3.58, 0.32, 0.139, black);
        else {
          const span = pitch * 0.38;
          line(s - span, 3.58, c === "V" ? s : s + span, 2.32, 0.32, 0.119, black);
          line(s + span, 3.58, c === "V" ? s : s - span, 2.32, 0.32, 0.119, black);
        }
      }
      line(0, 0.85, 0, 2.19, 0.279, 0.09, dark);
    }
    if (f.fine) for (let i = 0; i < 60; i++) {
      const a = tau * i / 60, u = Math.cos(a), v = Math.sin(a);
      stroke(p, x + 3.58 * u, h + 3.58 * v, x + 4.04 * u, h + 4.04 * v, 0.299, i % 5 ? 0.116 : 0.186, black);
    }
  }
  for (const [a, r, z] of [[0.226, 2.54, 0.43], [-0.656, 3.87, 0.485]]) {
    const u = Math.cos(a), v = Math.sin(a);
    p.form([[x - 0.19 * v, h + 0.19 * u], [x + r * u - 0.06 * v, h + r * v + 0.06 * u],
      [x + r * u + 0.06 * v, h + r * v - 0.06 * u], [x + 0.19 * v, h - 0.19 * u]], z, gilding);
    disk(p, x + 0.72 * r * u, h + 0.72 * r * v, z + 0.017, 0.235, gilding, 8);
  }
  disk(p, x, h, 0.54, 0.26, gilding, 10);
}

// The shafts occupy different survey planes. Keep the whole wall
// beyond either jamb, including the overhang at the north corner.
function openings(f, p, c, n, rise, top, base, width) {
  const step = width / n, half = width / 2, spring = top - rise;
  f.recess = arcade(f, top, [[-Infinity, c - half, 0], [c - half, c + half, null, top, base], [c + half, Infinity, 0]]);
  const edge = n === 2 ? 0.33 : 0.46;
  const far = distant(f);
  for (const sign of [-1, 1])
    p.box(c + sign * (half + edge / 2), base, -0.52, edge, top - base, 1.28, umber);
  for (let i = 0; i < n; i++) {
    const x = c + step * (i - (n - 1) / 2), r = step / 2;
    const head = [[x + r, top], ...arc(x, spring, r, rise - 0.18, far ? 5 : 10), [x - r, top]];
    p.form(head, 0.055, umber);
    p.form(head, -0.91, dark);
    if (!far) archTrim(p, x, spring, 0.131, r - 0.08, rise - 0.33, 0.15, relief);
    if (!i) continue;
    const mid = x - r;
    if (far) {
      p.box(mid, base, -0.16, 0.5, spring - base, 0.5, limestone);
      continue;
    }
    p.column(mid, base, -0.18, n === 2 ? 0.445 : 0.544, spring - base, limestone);
    p.box(mid, base, -0.2, 0.79, 0.67, 0.8, sandstone);
    p.column(mid, spring - 1.07, -0.19, 0.73, 0.87, sandstone);
    p.box(mid, spring - 0.36, -0.14, 0.92, 0.36, 0.97, limestone);
  }
  // Layered outer arch, sitting above the small heads.
  if (!far) archTrim(p, c, spring - 0.03, 0.185, half, half, 0.48, umber);
  archTrim(p, c, spring - 0.03, 0.206, half + 0.47, half + 0.47, 0.17, relief);
  if (f.fine) roundHead(p, c, spring, 0.219, half, half, 0.44, umber, clay, 15);
  p.box(c, base - 0.37, -0.49, width + 0.8, 0.37, 1.45, bronze);
}

function lattice(f, p, x, width) {
  const rows = 4, pitch = width / 8;
  if (distant(f)) return;
  for (let i = 0; i < rows; i++) {
    const y = 112.61 + i * 2.45;
    for (let j = 0; j < 8; j++) {
      const start = x - width / 2 + j * pitch;
      if (Math.hypot(start + pitch * 0.5 - x, y - 110.7) < 5.9) continue;
      for (const s of [0, 1]) {
        const l = start + s * pitch, r = start + pitch * 0.5;
        stroke(p, l, y, r, y + 1.12, 0.071, 0.24, umber);
        stroke(p, r, y + 1.12, l, y + 2.45, 0.073, 0.24, umber);
      }
    }
  }
}

function balcony(f, p, x) {
  p.box(x, 92.39, 0.77, 8.31, 0.55, 2.37, bronze);
  p.box(x, 92.91, 0.82, 8.59, 0.23, 2.45, black);
  if (!distant(f)) for (const i of [-3, -1, 1, 3])
    p.box(x + i, 90.81, 0.68, 0.26, 1.7, 1.43, bronze);
  p.box(x, 95.34, 1.89, 8.26, 0.125, 0.16, black);
  for (const s of [-1, 1]) p.box(x + s * 4.04, 95.34, 0.95, 0.15, 0.125, 1.9, black);
  if (!distant(f)) {
    for (let i = -9; i <= 9; i++) panel(p, x + i * 0.442, 93.08, 1.9, 0.079, 2.3, black);
    for (const i of [-3, -1, 1, 3]) p.box(x + i, 89.84, 0.19, 0.29, 1.17, 0.46, black);
  }
}

function tower(f, p) {
  // The NE elevation is split into two returns at the aisle roof.
  // Its narrow strip contributes part of the shaft but no second dial.
  const end = at(f, 25.39), short = end && f.w < 3;
  const x = end ? (short ? 8.36 : 6.215) : at(f, 205.39) ? 7.5 : f.w / 2;
  for (const [y, h, d, color] of [
    [91.24, 0.36, 0.43, umber], [97.45, 0.32, 0.39, relief], [110.71, 0.29, 0.33, umber],
    [122.9, 0.43, 0.38, umber], [126.16, 0.79, 1.48, bronze], [126.95, 0.42, 1.74, copper],
  ]) {
    if (!short && y > 93 && y < 112) {
      p.box((x - 3.78) / 2, y, d / 2 - 0.08, x - 3.76, h, d, color);
      p.box((x + 3.78 + f.w) / 2, y, d / 2 - 0.08, f.w - x - 3.76, h, d, color);
    } else p.box(f.w / 2, y, d / 2 - 0.08, f.w + 0.04, h, d, color);
  }
  if (short) return;
  for (const y of [42.85, 49.54, 56.22, 62.91, 69.6, 76.29])
    for (const s of [-1, 1]) panel(p, x + s * 4.25, y, 0.057, 0.39, 0.52, dark);
  if (f.base < 1 && !end)
    for (const h of [8.7, 15.4, 22.1, 28.8, 35.5])
      for (const s of [-1, 1]) panel(p, x + s * 4.25, h, 0.057, 0.39, 0.52, dark);
  panel(p, x, 71.61, 0.079, 1.12, 4.69, umber);
  panel(p, x, 71.83, 0.121, 0.63, 4.29, black);
  panel(p, x, 71.92, 0.153, 0.26, 4.11, sandstone);
  clock(f, p, x);
  balcony(f, p, x);
  openings(f, p, x, 3, 1.59, 112.43, 93.12, 7.56);
  lattice(f, p, x, 15.2);
  p.form([[x - 0.38, 112.45], [x + 0.38, 112.45], [x + 0.88, 114.53], [x - 0.88, 114.53]], 0.24, sandstone);
  if (!distant(f)) {
    const count = Math.round(f.w / 1.63);
    for (let i = 0; i < count; i++)
      p.box(f.w * (i + 0.5) / count, 123.39, 0.55, 0.36, 2.78, 1.39, bronze);
  }
}

function lantern(f, p) {
  const x = f.w / 2;
  for (const s of [-1, 1]) {
    p.box(x + s * (x - 0.51), 130.84, 0.09, 0.68, 24.31, 0.42, umber);
    for (const h of [132.5, 134.22]) panel(p, x + s * 0.91, h, 0.142, 0.6, 1.01, dark);
  }
  openings(f, p, x, 2, 1.43, 149.92, 137.64, 4.98);
  p.box(x, 136.88, 0.26, f.w + 0.21, 0.57, 0.91, sandstone);
  for (const s of [-1, 1])
    p.box(x + s * (x + 2.49) / 2, 148.23, 0.147, x - 2.16, 0.32, 0.63, relief);
  for (const [y, d, h, c] of [[137.23, 0.52, 0.28, bronze], [154.15, 0.88, 0.6, bronze], [155.54, 1.14, 0.66, copper]])
    p.box(x, y, d / 2 - 0.18, f.w + 0.68 * d, h, d, c);
  if (!distant(f)) for (const k of [-2, -1, 0, 1, 2]) p.box(x + 1.55 * k, 154.63, 0.42, 0.46, 0.94, 1, bronze);
  if (at(f, 25.39)) {
    // Align the cross and sphere with the actual summit of the copper cap.
    const X = -1036.46 - f.X, Y = -2446.71 - f.Y;
    const u = X * f.u + Y * f.v, v = X * f.v - Y * f.u;
    p.column(u, 162.43, v, 0.43, 13.12, bronze);
    for (const [h, w, t] of [
      [162.7, 0.91, 0.63], [163.33, 1.62, 0.55], [163.88, 1.93, 0.84], [164.72, 1.56, 0.57], [165.29, 0.79, 0.61],
    ])
      p.column(u, h, v, w, t, bronze);
    p.box(u, 172.17, v, 4.55, 0.28, 0.3, bronze);
    p.box(u, 172.17, v, 0.3, 0.28, 4.55, bronze);
    for (const sign of [-1, 1]) p.box(u, 172.17, v, 2.01, 0.15, 0.3, gilding, sign * 0.785);
  }
}

function paulTower(f, p) {
  const top = f.base + f.h;
  if (Math.abs(top - 156.25) < 0.09 && f.base > 130) lantern(f, offset(p, 0, -f.base, 0));
  else if (Math.abs(top - 128.15) < 0.08) tower(f, offset(p, 0, -f.base, 0));
  else return false;
  return true;
}

function light(f, p, x, y, w, h, n = 2, glass = 0x414044) {
  const pitch = w / n, r = pitch * 0.418, spring = y + h - r;
  if (distant(f)) {
    for (let i = 0; i < n; i++) {
      const a = x + pitch * (i - (n - 1) / 2);
      p.form([[a + r, y], ...arc(a, spring, r, r, 4), [a - r, y]], 0.116, glass);
    }
    panel(p, x, y - 0.26, 0.23, w + 0.27, 0.26, sandstone);
    return;
  }
  if (n > 1) archTrim(p, x, spring - 0.56, 0.081, w / 2, w * 0.46, 0.51, umber);
  for (let i = 0; i < n; i++) {
    const a = x + pitch * (i - (n - 1) / 2);
    const steps = f.fine ? 10 : 5;
    p.form([[a + r, y], ...arc(a, spring, r, r, steps), [a - r, y]], 0.112, glass);
    p.form([...arc(a, spring, r + 0.19, r + 0.19, steps), ...arc(a, spring, r, r, steps).reverse()], 0.174, sandstone);
    if (f.fine && h > 5) {
      panel(p, a, y, 0.143, 0.085, spring - y, bronze);
      for (let j = 1; j < 4; j++) panel(p, a, y + (spring - y) * j / 4, 0.145, r * 2, 0.109, bronze);
    }
    if (i) p.column(a - pitch / 2, y, 0.145, 0.269, spring - y, limestone);
  }
  p.box(x, y - 0.27, 0.171, w + 0.33, 0.28, 0.53, sandstone);
}

function portal(f, p, x, y, w, depth, stairs = w + 0.84) {
  const r = w / 2, scale = Math.max(w, 6.46), spring = y + scale * 1.12;
  if (distant(f)) {
    p.box(x, y - 4.12, depth / 2, stairs, 4.12, depth, 0x938b7a);
    arched(p, x, spring, 0.27, r, r, y, dark);
    archTrim(p, x, spring, 0.34, r, r, 0.73, sandstone);
    return;
  }
  stair(f, p, x, y, stairs, depth, true, 0x938b7a);
  arched(p, x, spring, 0.23, r, r, y, dark);
  for (const s of [-1, 1]) {
    const a = x + s * w * 0.23;
    p.box(a, y, 0.32, w * 0.446, scale * 1.09, 0.22, 0x71452f);
    if (f.fine) {
      for (const k of [0, 1, 2]) {
        panel(p, a, y + scale * (0.064 + k * 0.348), 0.45, w * 0.355, scale * 0.284, 0x523121);
        panel(p, a, y + scale * (0.081 + k * 0.348), 0.466, w * 0.317, scale * 0.245, 0x885039);
      }
      p.box(x + s * 0.231, y + 3.08, 0.548, 0.089, 1.38, 0.11, gilding);
    }
    p.box(x + s * (r + 0.67), y, 0.33, 0.77, spring - y, 0.86, relief);
    p.column(x + s * (r + 0.26), y, 0.73, 0.52, spring - y, limestone);
    p.box(x + s * (r + 0.51), spring - 0.47, 0.62, 1.18, 0.49, 1.21, sandstone);
  }
  for (const [d, c] of [[0.03, limestone], [0.39, relief], [0.75, sandstone], [1.11, umber]])
    archTrim(p, x, spring, 0.81 - d * 0.2, r + d, r + d, 0.36, c);
  if (f.fine) roundHead(p, x, spring, 0.879, r + 0.76, r + 0.76, 0.34, sandstone, limestone);
}

function rose(f, p, x, y) {
  if (distant(f)) {
    disk(p, x, y, 0.092, 10.51, sandstone, 24);
    disk(p, x, y, 0.123, 9.29, 0x2d343e, 24);
    for (let i = 0; i < 12; i++) {
      const t = tau * i / 12;
      stroke(p, x, y, x + Math.cos(t) * 9.24, y + Math.sin(t) * 9.24, 0.168, 0.41, limestone);
    }
    disk(p, x, y, 0.188, 1.72, 0x513b32, 12);
    return;
  }
  disk(p, x, y, 0.097, 10.71, umber, 40);
  disk(p, x, y, 0.126, 9.32, 0x2d343e, 40);
  for (const [r, w, c] of [[10.52, 0.31, sandstone], [9.9, 0.43, relief], [9.36, 0.39, limestone], [8.76, 0.21, sandstone]])
    ring(p, x, y, 0.168, r, w, c, 32);
  for (let i = 0; i < 12; i++) {
    const t = tau * i / 12, u = Math.cos(t), v = Math.sin(t);
    stroke(p, x + u * 1.82, y + v * 1.82, x + u * 8.74, y + v * 8.74, 0.23, 0.29, limestone);
    const a = t + tau / 24, c = Math.cos(a), s = Math.sin(a);
    disk(p, x + 6.81 * c, y + 6.81 * s, 0.201, 1.56, sandstone, 12);
    disk(p, x + 6.81 * c, y + 6.81 * s, 0.221, 1.31, 0x394958, 12);
    if (f.fine) stroke(p, x + 2 * c, y + 2 * s, x + 5.36 * c, y + 5.36 * s, 0.207, 0.087, 0x939389);
  }
  disk(p, x, y, 0.242, 2.27, limestone);
  disk(p, x, y, 0.266, 1.94, 0x604139);
  disk(p, x, y, 0.284, 1.52, 0x354554);
}

function bow(f, p) {
  const x = f.w / 2;
  p.box(x, 0.24, 0.11, f.w, 5.64, 0.41, 0x897760);
  for (const [y, h, c] of [
    [5.71, 0.54, sandstone], [24.41, 0.53, umber], [25.03, 0.42, sandstone], [62.71, 0.47, umber], [68.19, 0.71, relief],
  ])
    p.box(x, y, 0.24, f.w + 0.22, h, 0.78, c);
  for (const s of [-1, 1]) {
    p.box(x + s * 11.19, 5.66, 0.32, 1.31, 63.31, 0.87, relief);
    light(f, p, x + s * 14.91, 33.43, 3.42, 12.91, 1);
    p.box(17.8 + s * 7.85, 5.98, 1.31, 1.35, 15.7, 2.77, umber);
    p.box(17.8 + s * 7.85, 20.97, 1.67, 1.89, 0.58, 3.56, sandstone);
    p.column(17.8 + s * 7.9, 6.09, 2.92, 1.23, 14.96, limestone);
  }
  // The city sidewalk stops at the two cheeks of this landing.
  for (const s of [-1, 1]) {
    p.box(17.8 + s * 6.54, 2.25, 1.61, 4.19, 3.88, 3.28, 0x98836f);
    p.box(17.8 + s * 6.54, 5.83, 1.65, 4.26, 0.3, 3.41, sandstone);
  }
  // Fill just the two gaps beside the steps, stopping at the surveyed walk.
  p.apron?.([[8.76, 0.89], [13.67, 0.82], [13.61, 6.22], [9.09, 6.26]]);
  p.apron?.([[21.68, 0.75], [27.15, 0.68], [26.81, 6.05], [21.67, 6.16]]);
  portal(f, p, 17.68, 6.13, 8.03, 3.23, 7.92);
  p.box(17.8, 21.53, 1.86, 17.03, 1.05, 4.11, relief);
  p.form([[9.05, 22.47], [26.55, 22.47], [17.8, 27.38]], 3.96, clay);
  for (const s of [-1, 1]) {
    p.form([[17.8, 27.43], [17.8, 27.43, 4], [17.8 + s * 8.82, 22.51, 4], [17.8 + s * 8.82, 22.51]], 0, bronze, "plan");
    rail(p, 17.8, 27.48, 17.8 + s * 8.89, 22.58, 3.97, 0.46, 0.79, sandstone);
    rail(p, x, 80.63, x + s * 18.6, 69.86, 0.39, 0.76, 1.17, sandstone);
    rail(p, x, 79.51, x + s * 18.6, 68.74, 0.29, 0.55, 0.76, umber);
  }
  rose(f, p, x, 46.87);
  for (let i = -5; i <= 5; i++) light(f, p, x + i * 2.26, 63.69, 1.83, 4.13, 1, 0x633c32);
  p.box(x, 73.48, 0.41, 0.83, 5.15, 0.44, limestone);
  p.box(x, 76.58, 0.41, 3.69, 0.85, 0.44, limestone);
}

// Mount Auburn Street. Both the city footprint and the rear view show
// the projection between the flanking sacristies. Carry the brick face
// to a line inside the mapped wall. Movement still uses the full ring.
function apse(f, p) {
  const x = f.w / 2, reach = 19.89, eave = 61.37;
  f.recess = arcade(f, eave, [[-Infinity, Infinity, -reach]]);
  const front = offset(p, 0, 0, reach);
  front.box(x, -4.11, -0.04, f.w, 4.11, 0.26, 0x938673);
  for (const s of [-1, 1]) {
    const edge = x + s * x;
    const side = offset(p, edge, 0, reach / 2, s * Math.PI / 2);
    side.box(0, -0.13, -0.19, reach + 0.05, eave + 0.13, 0.38, clay);
    side.box(0, eave - 0.94, 0.08, reach, 0.39, 0.38, umber);
    light(f, side, s * 1.08, 45.29, 1.91, 10.63, 1, 0x635f56);
    if (f.fine) for (let i = 0; i < 10; i++)
      side.box((i - 4.5) * 1.94, eave - 1.62, 0.29, 0.41, 0.71, 0.67, bronze);
    p.form([[x, 71.14], [edge, eave], [edge, eave, reach + 0.42], [x, 71.14, reach + 0.42]], 0, 0x65716e,"plan");
    rail(front, x, 71.1, edge, eave, 0.39, 0.6, 0.87, bronze);
    rail(p, x, 79.41, edge, 69.47, 0.35, 0.79, 0.77, sandstone);
    rail(p, x, 78.04, edge, 68.1, 0.16, 0.73, 0.41, umber);
    light(f, front, x + s * 9.76, 11.46, 1.88, 6.95, 1, 0x635f56);
    panel(front, x + s * 9.76, 2.21, 0.157, 1.99, 4.08, dark);
    if (f.fine) for (let i = 0; i < 9; i++) {
      const a = i + 0.5;
      front.box(x + s * a * 1.83, 69.16 - a * 1.06, 0.33, 0.64, 0.95, 0.81, umber);
    }
  }
  front.form([[0, eave], [f.w, eave], [x, 71.14]], 0.025, clay);
  for (const [y, c] of [[9.6, sandstone], [10.29, umber], [24.64, umber], [25.2, bronze]])
    front.box(x, y, 0.12, f.w + 0.08, 0.32, 0.52, c);
  // Small stone hood and cruciform relief. Omit sculptural detail.
  arched(front, x, 19.67, 0.19, 2.11, 2.37, 17.21, dark);
  archTrim(front, x, 19.67, 0.37, 2.11, 2.37, 0.29, sandstone);
  front.box(x, 13.36, 0.43, 0.39, 7.82, 0.37, limestone);
  front.box(x, 18.22, 0.44, 3.89, 0.39, 0.42, limestone);
  for (const s of [-1, 1])
    rail(front, x, 23.01, x + s * 2.78, 20.81, 0.74, 0.29, 1.57, bronze);
}

function vent(f, p) {
  // Two narrow returns share each rear elevation.
  const rear = at(f, 205.39);
  if (rear && f.w < 3.7) return;
  const width = rear ? (f.w < 4 ? 7.35 : 8.28) : f.w;
  const x = rear && f.w < 4 ? 0.03 : width / 2;
  for (const y of [78.5, 81.31, 88.61])
    p.box(x, y, 0.19, width + 0.43, 0.41, 0.65, umber);
  light(f, p, x, 82.46, width - 0.88, 5.03, 3, black);
}

function aisle(f, p) {
  const x = f.w / 2, top = f.base + f.h;
  if (at(f, 25.39) && !f.base && top > 69 && f.w > 5) {
    const east = f.w < 6;
    if (east) portal(f, p, 2.28, 6.1, 3.31, 4.54, 3.67);
    else portal(f, p, 1.29, 6.1, 3.51, 3.94, 4.37);
    for (const y of [29.84, 51.42]) light(f, p, x, y, 2.03, 6.9, 1);
    for (const y of [5.6, 24.39, 63.81, 68.69])
      p.box(x, y, 0.22, f.w + 0.34, 0.56, 0.63, sandstone);
    return;
  }
  if (at(f, 205.39) && !f.base && f.h > 65 && f.w > 30) return apse(f, p);
  if (f.base > 37 && f.w > 26) {
    const n = Math.max(2, Math.round(f.w / 14.59));
    for (let i = 0; i < n; i++) light(f, p, f.w * (i + 0.5) / n, 47.28, 6.35, 11.78, 2, 0x61625a);
    p.box(x, 62.94, 0.12, f.w, 0.38, 0.49, umber);
    p.box(x, 63.42, 0.31, f.w + 0.12, 0.42, 0.86, bronze);
    if (f.fine) for (let k = 1; k < f.w / 2.16; k++) p.box(k * 2.16, 62.33, 0.38, 0.43, 0.78, 0.65, bronze);
    return;
  }
  // Two short ventilators flank the apse under small pitched roofs.
  if (top > 88 && f.w > 3) return vent(f, p);
  if (f.base > 5 || f.w < 4.45) return;
  // Omit the secondary plane of the enclosed school connection.
  if (at(f, 115.39) && f.h < 21 && f.w > 22) return;
  for (const [y, c] of [[8.78, sandstone], [9.52, umber], [10.11, relief], [f.h - 1.45, umber], [f.h - 0.78, bronze]])
    p.box(x, y, 0.16, f.w + 0.1, 0.32, 0.45, c);
  if (f.h < 21 && at(f, 205.39) && f.w > 32) {
    p.box(x, -4.25, 0.08, f.w, 3.91, 0.27, 0x8d806f);
  } else {
    const low = Math.min(f.rise?.(0, 0.35) ?? 0, f.rise?.(f.w, 0.35) ?? 0);
    p.box(x, low - 1.21, 0.08, f.w, 2.94, 0.27, 0x8d806f);
  }
  if (at(f, 295.39) && f.w > 33 && f.w < 40) {
    light(f, p, 15.75, 12.19, 10.41, 19.52, 3, 0xa89267);
    archTrim(p, 15.75, 29.01, 0.16, 7.98, 7.84, 0.73, umber);
    for (const s of [-1, 1]) rail(p, 15.72, 41.77, 15.72 + s * 14.22, 32.21, 0.39, 0.59, 0.99, bronze);
    return;
  }
  if (at(f, 205.39) && f.w > 32) {
    const base = f.rise?.(15.57, 0.3) ?? -3.3;
    for (let i = 0; i < 3; i++) {
      const col = 6.15 + i * 9.42;
      light(f, p, col, 11.21, 2.34, 6.34, 1, 0x6f6759);
      if (i !== 1) panel(p, col, 0.27, 0.224, 1.86, 4.31, black);
    }
    p.box(15.57, base - 0.14, 0.17, 5.41, 8.45, 0.47, 0x80512e);
    p.box(15.57, base + 8.31, 0.3, 5.76, 0.33, 0.75, sandstone);
    for (const s of [-1, 1]) panel(p, 15.57 + s * 1.3, base, 0.44, 2.43, 8.12, 0x97633a);
    return;
  }
  if (f.h > 28) {
    const n = Math.max(1, Math.round(f.w / 14.92));
    for (let i = 0; i < n; i++) {
      const u = f.w * (i + 0.5) / n;
      light(f, p, u, 13.61, Math.min(5.61, f.w - 1.1), 11.07, f.w < 10 ? 1 : 2);
      panel(p, u, 4.03, 0.133, 1.76, 3.04, dark);
    }
  } else if (f.h > 15) {
    const n = Math.max(1, Math.round(f.w / 8.74));
    for (let i = 0; i < n; i++) light(f, p, f.w * (i + 0.5) / n, 12, 2.23, 5.36, 1, 0x948671);
  }
}

export function drawParish(f, p) {
  if (f.row !== 16653) return false;
  if (paulTower(f, p)) return true;
  if (f.front) bow(f, p);
  else aisle(f, offset(p, 0, -f.base, 0));
  return true;
}
