// The Harvard Lampoon's castle between Bow and Mount Auburn Streets.
// The 2010 City mesh supplies the round tower, gables, dormers and chimneys.
// Everything here is laid over that mesh and leaves its walls in place.
import { offset, panel, stroke, disk, arc, arched, archTrim } from "./neighborhood-harvard-joinery.mjs";
import { seamedPlane } from "./civic/standing-seams.mjs";

const brick = 0x80503f, umber = 0x5c352c, stone = 0xcfbf9f, shade = 0xa8987b, granite = 0x9c9a94;
const glass = 0x343b42, lead = 0x5b5f60, iron = 0x24272a, copper = 0x7ea698;
const tile = 0xb0603c, groove = 0x7d3f2a, yellow = 0xe8cc2a, purple = 0x4b3f86, red = 0xb02a2c;
const rad = Math.PI / 180;

// The tower's survey center, and the building's long axis running east from it.
const center = [-1433.4, -2321], axis = [0.90408, -0.42736];
const radius = 8.68, eave = 29.1, landing = 5.2;
const far = (f) => f.dist > (f.mobile ? 170 : 290);

export const lampoon = {
  6363: {
    id: "424-2", name: "Harvard Lampoon", recorded: "Harvard Lampoon Building", tone: brick, kind: "brick", use: "civic",
    bearing: 205.2, frontWidth: 41.2, upper: true, section: true, blank: true, screenFinish: true,
    floors: 2, minH: 3, minW: 1.2, roof: tile, seams: true,
    sourceDate: "2010-04-14", sourcePeak: 45.94, sourceHeight: 46.8,
  },
};

function spot(f, a, n) {
  const x = center[0] + a * axis[0] - n * axis[1] - f.X, y = center[1] + a * axis[1] + n * axis[0] - f.Y;
  return [x * f.u + y * f.v, x * f.v - y * f.u];
}

// A pen for the wall between two plan points, left to right from outside.
function wall(f, p, from, to) {
  const [x, z] = spot(f, ...from), [X, Z] = spot(f, ...to), turn = Math.atan2(z - Z, X - x);
  const pen = offset(p, x, 0, z, turn);
  pen.brick = offset({ form: p.screen ?? p.form }, x, 0, z, turn).form;
  pen.w = Math.hypot(X - x, Z - z);
  return pen;
}

// A pen touching the tower. Zero degrees faces the steps and positive
// angles turn toward Mount Auburn Street.
function tangent(f, p, angle, r = radius) {
  const [x, z] = spot(f, 0, 0), t = (angle - 90) * rad;
  return offset(p, x + r * Math.sin(t), 0, z + r * Math.cos(t), t);
}

function hoop(f, p, y, h, depth, color, from = -108, to = 108, r = radius) {
  const n = Math.max(1, Math.round((to - from) / (far(f) ? 24 : 10))), step = (to - from) / n;
  const w = 2 * (r + depth) * Math.tan((step * rad) / 2) + 0.03;
  for (let i = 0; i < n; i++)
    tangent(f, p, from + step * (i + 0.5), r).box(0, y, depth / 2 - 0.12, w, h, depth + 0.24, color);
}

// Rings between [radius, height, color] stations.
function turned(f, p, stations, n) {
  const half = Math.tan(Math.PI / n);
  for (let i = 0; i < n; i++) {
    const pen = tangent(f, p, (360 * i) / n, 0);
    for (let j = 1; j < stations.length; j++) {
      const [r, y] = stations[j - 1], [R, Y, color] = stations[j];
      pen.form([[-r * half, y, r], [r * half, y, r], [R * half, Y, R], [-R * half, Y, R]], 0, color,
        Math.abs(Y - y) < Math.abs(R - r) * 0.5 ? "plan" : "wall");
    }
  }
}

// The 2010 dome was copper. Its clay tile follows the restoration.
const dome = [
  [9.45, 28.72], [9.62, 28.95, umber], [8.75, 30, tile], [8.1, 31.4, tile], [7.35, 32.9, tile],
  [6.45, 34.25, tile], [5.4, 35.45, tile], [4.2, 36.45, tile], [2.95, 37.25, tile],
  [2.3, 37.45, iron], [2.05, 38.3, iron], [2.2, 38.35, iron], [2.2, 38.65, iron], [0.02, 38.75, iron],
];

function cage(f, p) {
  const profile = [[1.72, 38.65], [2.02, 39.3], [2.13, 40], [1.92, 40.8], [1.45, 41.6], [0.95, 42.4], [0.68, 43.2]];
  const n = far(f) ? 8 : 16;
  for (let i = 0; i < n; i++) {
    const pen = tangent(f, p, (360 * i) / n, 0), side = 0.055;
    for (let j = 1; j < profile.length; j++) {
      const [r, y] = profile[j - 1], [R, Y] = profile[j];
      pen.form([[-side, y, r], [side, y, r], [side, Y, R], [-side, Y, R]], 0, iron);
      pen.form([[0, y, r - 0.1], [0, y, r + 0.02], [0, Y, R + 0.02], [0, Y, R - 0.1]], 0, 0x3b4042, "side");
    }
  }
  for (const [r, y] of [[2.02, 39.24], [2.13, 40], [1.62, 41.32]])
    hoop(f, p, y, 0.11, 0.05, iron, -180, 180, r);
  const [x, z] = spot(f, 0, 0);
  p.column(x, 38.7, z, 0.36, 4.7, 0x3b4042);
  for (const [y, d, h] of [[43.15, 1.62, 0.26], [43.41, 1.15, 0.3], [43.71, 0.72, 0.5], [44.21, 0.92, 0.16]])
    p.column(x, y, z, d, h, iron);
  p.column(x, 44.37, z, 0.33, 1.2, 0x4d4a43);
  p.column(x, 45.5, z, 0.52, 0.34, 0x3b4042);
}

// The ibis faces the front steps, seen here in profile from either street.
function ibis(f, p) {
  const [x, z] = spot(f, 0, 0), pen = offset(p, x, 45.8, z);
  const tone = 0x6f9486;
  const body = [[-0.62, 2.02], [-0.3, 1.5], [0.3, 1.3], [1.35, 1.02], [1.05, 1.42], [0.78, 2.1], [0.2, 2.62], [-0.42, 2.72]];
  const neck = [[-0.6, 2.2], [-0.3, 2.62], [-0.36, 3.1], [-0.46, 3.42], [-0.72, 3.5], [-0.86, 3.34], [-0.66, 3.05]];
  const bill = [[-0.8, 3.48], [-1.12, 3.28], [-1.38, 2.86], [-1.3, 2.86], [-1.04, 3.17], [-0.78, 3.3]];
  // Two angled skins give the body some thickness from the front as well.
  for (const d of [-1, 1]) {
    pen.form(body.map(([a, b]) => [a, b, d * (0.34 - Math.abs(b - 1.95) * 0.3)]), 0, tone);
    for (const path of [neck, bill]) pen.form(path, d * 0.09, tone);
  }
  pen.box(-0.55, 2.2, 0, 0.32, 1.25, 0.2, tone);
  pen.box(0, 1.6, 0, 0.72, 0.8, 0.62, tone);
  pen.box(0.06, 0, 0, 0.1, 1.5, 0.1, tone);
  stroke(pen, -0.02, 0.62, -0.95, 1.05, 0, 0.09, tone);
  stroke(pen, -0.3, 0.05, -1.55, 1.75, 0, 0.09, tone);
}

function lantern(f, p) {
  const pen = tangent(f, p, 0);
  pen.box(0, 23.2, 0.14, 0.16, 4.1, 0.14, iron);
  pen.box(0, 26.7, 0.85, 0.12, 0.13, 1.6, iron);
  pen.box(0, 23.6, 1.45, 0.98, 1.9, 0.98, 0xc99b35);
  for (const y of [23.42, 24.5, 25.45]) pen.box(0, y, 1.45, 1.14, 0.17, 1.14, iron);
  for (const a of [-1, 1]) for (const b of [-1, 1]) pen.box(a * 0.5, 23.5, 1.45 + b * 0.5, 0.12, 2, 0.12, iron);
  pen.column(0, 25.6, 1.45, 0.78, 0.36, iron);
  pen.column(0, 25.9, 1.45, 0.3, 0.8, iron);
}

function doorway(f, p) {
  const pen = tangent(f, p, 0);
  // One flat ashlar face sits across the curve and dies into the brick.
  const slab = (w, y, h, z = 0.3, c = stone) => pen.box(0, y, z - 0.75, w, h, 1.5, c);
  for (const s of [-1, 1]) {
    pen.box(s * 3.05, landing, -0.45, 1.9, 7.9, 1.5, stone);
    pen.box(s * 3.5, 11.35, -0.62, 2.5, 2.7, 1.5, stone);
    pen.box(s * 2.86, landing, 0.42, 0.44, 7.6, 0.34, shade);
  }
  slab(5.8, 13.1, 1.7, 0.18);
  slab(6.5, 14.72, 0.42, 0.72);
  slab(5.4, 15.14, 0.95, 0.24);
  slab(3.9, 16.09, 1.05, 0.27);
  pen.box(0, 14.05, -0.5, 7.6, 0.55, 1.6, stone);
  // Low arch and blank tympanum over the painted planks.
  arched(pen, 0, 12.75, 0.32, 2.36, 1.62, landing, shade);
  arched(pen, 0, 12.6, 0.35, 2.06, 1.42, landing, 0xbdaa88);
  if (!far(f)) archTrim(pen, 0, 12.75, 0.42, 2.36, 1.62, 0.32, stone);
  panel(pen, 0, landing, 0.4, 3.86, 7.3, red);
  panel(pen, 0, landing + 0.05, 0.43, 3.46, 7.08, purple);
  const bottom = landing + 0.05, top = bottom + 7.08, mid = (bottom + top) / 2;
  pen.form([[-1.73, bottom], [1.73, bottom], [0.16, mid], [-0.16, mid]], 0.46, yellow);
  pen.form([[-0.16, mid], [0.16, mid], [1.73, top], [-1.73, top]], 0.46, yellow);
  disk(pen, 0, mid, 0.49, 0.62, red, far(f) ? 10 : 20);
  if (f.fine) {
    for (let i = -3; i <= 3; i++) panel(pen, i * 0.49, bottom, 0.475, 0.035, 7.08, 0x6d5c4a);
    for (const y of [bottom + 0.75, top - 0.95]) for (const u of [-1.3, -0.45, 0.45, 1.3]) pen.box(u, y, 0.52, 0.17, 0.2, 0.12, iron);
    for (const y of [mid - 1.1, mid + 1]) pen.box(0, y, 0.52, 0.17, 0.2, 0.12, iron);
  }
  // Upper window and the shouldered hood.
  for (const s of [-1, 1]) {
    pen.box(s * 1.25, 17.05, -0.35, 1.05, 3.6, 1.3, stone);
    pen.box(s * 1.72, 19.35, 0.18, 0.62, 0.36, 0.6, shade);
  }
  pen.box(0, 20.35, -0.3, 3.55, 0.75, 1.35, stone);
  pen.box(0, 20.95, 0.1, 3.75, 0.26, 0.85, shade);
  arched(pen, 0, 19.65, 0.1, 0.74, 0.5, 17.1, glass);
  pen.box(0, 16.75, 0.35, 2.4, 0.4, 0.9, stone);
  // The white pole rises straight out from the sill.
  const [z0, y0, z1, y1] = [0.4, 17.3, 6.6, 21.3], w = 0.13;
  for (const s of [-1, 1]) pen.form([[s * w, y0 - w, z0], [s * w, y0 + w, z0], [s * w, y1 + w, z1], [s * w, y1 - w, z1]], 0, 0xe9e8e2, "side");
  for (const s of [-1, 1]) pen.form([[-w, y0 + s * w, z0], [w, y0 + s * w, z0], [w, y1 + s * w, z1], [-w, y1 + s * w, z1]], 0, 0xe9e8e2, "plan");
}

function tower(f, p) {
  for (const s of [-1, 1]) {
    const span = (y, h, d, c, start = 24) => s < 0 ? hoop(f, p, y, h, d, c, -108, -start) : hoop(f, p, y, h, d, c, start, 108);
    span(14.1, 0.5, 0.42, stone);
    span(11.35, 0.85, 0.16, stone);
    span(7.75, 0.5, 0.2, stone);
    for (const angle of [23.6, 70]) {
      const eye = tangent(f, p, s * angle);
      eye.form([[-1.62, 26], [0, 24.4], [1.62, 26], [0, 27.6]], 0.13, stone);
      disk(eye, 0, 26, 0.17, 1.03, shade, 24);
      disk(eye, 0, 26, 0.2, 0.86, 0x3c3a37, 24);
      disk(eye, 0, 26, 0.23, 0.68, 0x56646b, 20);
      if (f.fine) for (const a of [0, 90]) stroke(eye, -0.68 * Math.cos(a * rad), 26 - 0.68 * Math.sin(a * rad), 0.68 * Math.cos(a * rad), 26 + 0.68 * Math.sin(a * rad), 0.25, 0.06, lead);
    }
    const low = tangent(f, p, s * 41.5);
    panel(low, 0, 8.1, 0.12, 1.75, 3.35, stone);
    panel(low, 0, 8.4, 0.2, 0.76, 2.95, glass);
    const slit = tangent(f, p, s * 58);
    for (const y of [17.6, 21.15]) slit.box(0, y, 0.05, 1.35, 0.6, 0.3, stone);
    panel(slit, 0, 18.15, 0.1, 0.72, 3.05, glass);
    if (!far(f)) for (const angle of [47, 88]) star(tangent(f, p, s * angle), 0, 12.95);
  }
  doorway(f, p);
  lantern(f, p);
  turned(f, p, dome, far(f) ? 16 : 40);
  if (f.fine) ribs(f, p);
  hoop(f, p, eave - 0.75, 0.42, 0.6, umber);
  cage(f, p);
  ibis(f, p);
}

// Barrel tiles thin out toward the collar, with a shadow at each course.
function ribs(f, p) {
  for (let j = 2; j < 9; j++) {
    const [r, y] = dome[j - 1], [R, Y] = dome[j], n = j < 5 ? 60 : j < 7 ? 40 : 24;
    for (let i = 0; i < n; i++) {
      const pen = tangent(f, p, (360 * (i + 0.5)) / n, 0.05), w = (0.3 * Math.PI * r) / n, W = (0.3 * Math.PI * R) / n;
      pen.form([[-w, y, r], [w, y, r], [W, Y, R], [-W, Y, R]], 0, i % 2 ? 0x96492f : 0xbd6b44);
    }
    hoop(f, p, y, 0.09, 0.07, groove, -180, 180, r);
  }
}

function star(pen, x, y, r = 0.62) {
  const c = 0xa9b698;
  panel(pen, x, y - r * 0.72, 0.13, r * 1.44, r * 1.44, c);
  pen.form([[x - r, y], [x, y - r], [x + r, y], [x, y + r]], 0.15, c);
  disk(pen, x, y, 0.17, r * 0.45, 0x74856c, 12);
}

// Perpendicular tracery under a four-centred head.
function greatWindow(f, pen, x) {
  const w = 5.5, bottom = 12.7, spring = 20.1, rise = 2.75, r = w / 2;
  arched(pen, x, spring, 0.13, r + 0.62, rise + 0.62, bottom - 0.55, stone);
  arched(pen, x, spring, 0.17, r, rise, bottom, glass);
  if (far(f)) return;
  archTrim(pen, x, spring, 0.34, r + 0.55, rise + 0.55, 0.28, stone);
  for (const s of [-1, 1]) {
    pen.box(x + s * (r + 0.2), bottom, 0.12, 0.42, spring - bottom, 0.45, stone);
    pen.box(x + s * (r + 1.02), spring - 0.35, 0.22, 0.75, 0.32, 0.5, stone);
    pen.box(x + s * r / 3, bottom, 0.14, 0.24, spring - bottom + 0.8, 0.36, stone);
    stroke(pen, x + s * r / 3, spring + 0.7, x + s * r * 0.62, spring + 2.1, 0.3, 0.2, stone);
    stroke(pen, x + s * r / 3, spring + 0.7, x, spring + 1.9, 0.3, 0.2, stone);
  }
  for (const y of [16.25, 18.35]) pen.box(x, y, 0.14, w, 0.26, 0.38, stone);
  for (const s of [-1, 0, 1]) archTrim(pen, x + s * r * 0.667, spring - 0.1, 0.29, 0.72, 0.75, 0.15, stone);
  pen.box(x, bottom - 0.6, 0.2, w + 1.5, 0.45, 0.75, stone);
  if (f.fine) for (let i = 1; i < 9; i++) panel(pen, x, bottom + i * 0.85, 0.185, w, 0.045, lead);
}

const digits = {
  0: [[0, 0, 0, 1], [0, 1, 0.55, 1], [0.55, 1, 0.55, 0], [0.55, 0, 0, 0]],
  1: [[0.28, 0, 0.28, 1], [0.05, 0, 0.5, 0], [0.08, 0.86, 0.28, 1]],
  6: [[0.5, 1, 0.05, 0.6], [0.05, 0.6, 0.05, 0], [0.05, 0, 0.55, 0], [0.55, 0, 0.55, 0.5], [0.55, 0.5, 0.05, 0.5]],
  7: [[0, 1, 0.56, 1], [0.56, 1, 0.2, 0]],
  8: [[0, 0, 0, 1], [0, 1, 0.55, 1], [0.55, 1, 0.55, 0], [0.55, 0, 0, 0], [0, 0.52, 0.55, 0.52]],
  9: [[0.55, 0, 0.55, 1], [0.55, 1, 0.05, 1], [0.05, 1, 0.05, 0.48], [0.05, 0.48, 0.55, 0.48]],
};
function date(pen, x, y, text) {
  [...text].forEach((c, i) => {
    for (const [a, b, A, B] of digits[c]) {
      const o = x + (i - 2) * 0.92 + 0.16;
      stroke(pen, o + a * 1.1, y + b * 1.6, o + A * 1.1, y + B * 1.6, 0.24, 0.17, iron);
    }
  });
}

// A brick block carrying the same texture as the surveyed wall.
function block(pen, x, X, y, Y, z, Z) {
  const face = (path, side) => pen.brick(path, 0, brick, side);
  face([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]]);
  face([[X, y, z], [x, y, z], [x, Y, z], [X, Y, z]]);
  face([[x, y, z], [x, y, Z], [x, Y, Z], [x, Y, z]], "side");
  face([[X, y, Z], [X, y, z], [X, Y, z], [X, Y, Z]], "side");
}

// Stepped parapet. Each merlon has the small gabled cap seen in the photographs.
function stepped(f, pen, [x, y], [px, py], [X, Y], steps, lift = 1.5, thick = 1.5) {
  const front = 0.16, back = front - thick;
  for (const [ex, ey, s] of [[x, y, 1], [X, Y, -1]]) {
    const run = (px - ex) / (steps + 0.35);
    for (let i = 0; i < steps; i++) {
      const a = ex + run * i, b = ex + run * (i + 1), low = ey + ((py - ey) * (b - ex)) / (px - ex);
      const under = ey + ((py - ey) * (a - ex)) / (px - ex) - 0.6, top = low + lift;
      block(pen, Math.min(a, b), Math.max(a, b), under, top, back, front);
      const w = Math.abs(run) + 0.12, m = (a + b) / 2;
      if (far(f)) pen.box(m, top, (front + back) / 2, w, 0.25, thick + 0.2, umber);
      else for (const d of [0, 1]) {
        const z = d ? front + 0.1 : back - 0.1, zz = (front + back) / 2;
        pen.form([[m - w / 2, top, z], [m + w / 2, top, z], [m + w / 2, top + 0.6, zz], [m - w / 2, top + 0.6, zz]], 0, umber, "wall");
      }
    }
  }
  return [front, back];
}

function gable(f, pen, foot, peak, end, year) {
  const [front, back] = stepped(f, pen, foot, peak, end, 5);
  const [x, y] = peak;
  // Diagonal pier at the summit, corbelled from the face.
  block(pen, x - 1.45, x + 1.45, y - 2.2, y + 3.1, back, front);
  pen.box(x, y + 3.1, (front + back) / 2, 3.5, 0.45, 2.1, 0x51483f);
  if (!far(f)) {
    pen.brick([[x - 0.62, y - 0.6, front], [x, y - 0.6, front + 0.6], [x, y + 3.1, front + 0.6], [x - 0.62, y + 3.1, front]], 0, brick);
    pen.brick([[x, y - 0.6, front + 0.6], [x + 0.62, y - 0.6, front], [x + 0.62, y + 3.1, front], [x, y + 3.1, front + 0.6]], 0, brick);
    pen.form([[x - 0.62, y - 0.6, front], [x, y - 1.7, front], [x, y - 0.6, front + 0.6]], 0, umber);
    pen.form([[x, y - 0.6, front + 0.6], [x, y - 1.7, front], [x + 0.62, y - 0.6, front]], 0, umber);
  }
  greatWindow(f, pen, x);
  if (year && !far(f)) date(pen, x, 26.6, year);
  // Belt courses, ground-floor light and the glazed medallions between.
  for (const [h, t, d] of [[11.8, 0.42, 0.42], [9.15, 0.95, 0.3], [0.2, 1.7, 0.36]]) pen.box(pen.w / 2, h, d / 2 - 0.05, pen.w, t, d, stone);
  if (far(f)) return;
  for (const u of [0.24, 0.76]) star(pen, pen.w * u, 10.95, 0.55);
  // Wrought anchors either side of the arch.
  if (f.fine) for (const s of [-1, 1]) {
    pen.box(x + s * 4.55, 19.9, 0.12, 0.13, 1.7, 0.12, iron);
    for (const h of [20.3, 20.9]) pen.box(x + s * 4.55, h, 0.12, 0.8, 0.12, 0.12, iron);
  }
}

function lowLight(f, pen, x, y, w, h, n) {
  panel(pen, x, y - 0.4, 0.13, w + 0.8, h + 0.8, stone);
  for (let i = 0; i < n; i++) panel(pen, x + (w / n) * (i - (n - 1) / 2), y, 0.17, w / n - 0.22, h, glass);
  pen.box(x, y - 0.55, 0.2, w + 1, 0.32, 0.55, stone);
}

// The long middle range: piers and slots under a stone lintel, then dormers.
function range(f, p, from, to, dormers, n) {
  const pen = wall(f, p, from, to), { w } = pen;
  for (const [h, t, d] of [[11.8, 0.42, 0.4], [9.15, 0.62, 0.55], [0.2, 1.3, 0.34]]) pen.box(w / 2, h, d / 2 - 0.05, w, t, d, stone);
  pen.box(w / 2, 17.95, 0.5, w, 0.36, 1.1, iron);
  const pitch = w / n;
  for (let i = 0; i < n; i++) {
    const x = pitch * (i + 0.5);
    panel(pen, x, 1.5, 0.09, 1.95, 7.6, umber);
    panel(pen, x, 4.6, 0.13, 1.25, 4.1, glass);
    if (far(f)) continue;
    pen.box(x, 4.3, 0.16, 1.55, 0.3, 0.4, stone);
    for (const s of [-1, 1]) block(pen, x + s * 1.55 - 0.55, x + s * 1.55 + 0.55, 1.4, 9.15, 0, 0.42);
    if (i % 2 === 0) star(pen, x, 10.95, 0.5);
    if (f.fine && i % 3 === 1) pen.box(x, 13.6, 0.12, 0.13, 1.9, 0.12, iron);
  }
  for (const [a, b] of dormers) {
    const d = wall(f, p, a, b), x = d.w / 2, sill = 20.6, head = 25.95;
    stepped(f, d, [0, head - 0.4], [x, 29.6], [d.w, head - 0.4], 2, 1.05, 1.1);
    block(d, x - 0.62, x + 0.62, 28.4, 31.5, -0.94, 0.16);
    d.box(x, 31.5, -0.39, 1.5, 0.3, 1.35, umber);
    panel(d, x, sill, 0.12, 4.5, 5.35, stone);
    for (const s of [-1, 1]) {
      panel(d, x + s * 0.98, sill + 0.3, 0.16, 1.6, 2.6, glass);
      panel(d, x + s * 0.98, sill + 3.15, 0.16, 1.6, 1.75, glass);
      if (!far(f)) d.box(x + s * 2.2, sill, 0.16, 0.26, 5.4, 0.42, stone);
    }
    if (far(f)) continue;
    d.box(x, sill - 0.25, 0.25, 5, 0.35, 0.75, stone);
    d.box(x, head, 0.2, 5, 0.3, 0.55, stone);
    d.form([[x - 0.55, 27.6], [x, 27.05], [x + 0.55, 27.6], [x, 28.15]], 0.19, stone);
  }
}

// The Plympton Street end with its shop windows, balcony and paired chimneys.
function eastEnd(f, p) {
  const pen = wall(f, p, [84.7, -8.2], [83.05, 16.9]), { w } = pen, mid = w / 2;
  pen.box(mid, 8.35, 0.2, w, 1, 0.5, stone);
  for (const x of [0.75, 7.75, w - 7.75, w - 0.75]) {
    pen.box(x, 0, 0.2, 1.6, 1.5, 0.7, stone);
    block(pen, x - 0.7, x + 0.7, 1.4, 8.35, 0, 0.42);
    pen.box(x, 7.7, 0.24, 1.6, 0.65, 0.65, stone);
  }
  for (const s of [-1, 1]) {
    const x = mid + s * (mid - 4.25);
    panel(pen, x, 0.6, 0.1, 5.5, 7.6, iron);
    pen.glass(x, 2.6, 0.14, 5, 5.3, 1);
    if (!far(f)) {
      for (const u of [-0.83, 0.83]) panel(pen, x + u, 2.6, 0.19, 0.16, 5.3, iron);
      panel(pen, x, 6.35, 0.19, 5, 0.16, iron);
    }
  }
  panel(pen, mid, 0.6, 0.1, 7.6, 7.7, 0x2a2523);
  panel(pen, mid, 1, 0.15, 3, 6.9, 0x17191b);
  panel(pen, mid, 1.6, 0.18, 2.2, 5.9, 0x3a4247);
  pen.box(mid, -0.4, 0.7, 6.6, 1.05, 1.6, granite);
  // Balcony door at the Mount Auburn Street end.
  panel(pen, 4.35, 10.1, 0.12, 4, 7.6, stone);
  panel(pen, 4.35, 10.1, 0.16, 2.9, 6.8, 0x24211f);
  // Iron balcony carried across the whole front.
  pen.box(mid, 9.45, 1.75, w + 0.4, 0.5, 3.7, iron);
  const rail = (q, len) => {
    for (const y of [10.2, 12.65, 13.15]) q.box(0, y, 0, len, 0.13, 0.16, iron);
    if (far(f)) return;
    const n = Math.round(len / (f.fine ? 0.42 : 0.9));
    for (let i = 0; i <= n; i++) q.box(-len / 2 + (len * i) / n, 9.95, 0, 0.075, 3.25, 0.075, iron);
  };
  rail(offset(pen, mid, 0, 3.5), w + 0.3);
  for (const s of [-1, 1]) rail(offset(pen, mid + s * (mid + 0.15), 0, 1.8, Math.PI / 2), 3.4);
  for (const x of [0, w * 0.34, w * 0.67, w]) {
    pen.box(x, 9.9, 3.5, 0.22, 3.9, 0.22, iron);
    pen.column(x, 13.8, 3.5, 0.36, 0.4, iron);
  }
  // The surveyed chimneys stand on long stone corbels.
  const stacks = [9.0, 16.75];
  for (const x of stacks) {
    block(pen, x - 1.35, x + 1.35, 15.6, 38.9, -1.4, 0.62);
    pen.box(x, 38.6, -0.35, 3.1, 0.42, 2.5, umber);
    for (const y of [16.1, 20.2, 23.9]) pen.box(x, y, 0.38, 2.86, 0.6, 0.8, stone);
    pen.box(x, 14.9, 0.38, 2.3, 0.75, 1.05, stone);
    pen.box(x, 12.1, 0.2, 1.35, 2.85, 0.75, stone);
    if (!far(f)) pen.box(x, 11.7, 0.25, 1.7, 0.45, 0.95, stone);
  }
  const c = (stacks[0] + stacks[1]) / 2;
  block(pen, stacks[0], stacks[1], 15.9, 28.6, -1.2, 0.2);
  for (const [k, y] of [[2.3, 29.8], [1.2, 31]]) {
    block(pen, c - k, c + k, 28.4, y, -1.2, 0.2);
    pen.box(c, y, -0.5, 2 * k + 0.2, 0.25, 1.7, umber);
  }
  for (const y of [16.1, 20.2]) pen.box(c, y, 0.18, 5.1, 0.6, 0.4, stone);
  panel(pen, c, 20.7, 0.25, 2.1, 4.1, stone);
  panel(pen, c, 21, 0.3, 1.05, 3.1, glass);
  disk(pen, c, 27, 0.25, 0.95, stone, 20);
  disk(pen, c, 27, 0.28, 0.6, 0x8c8a78, 16);
  pen.box(mid, 22.2, 0.45, w, 0.38, 1, iron);
}

// Copper ventilator on the ridge. It wraps the octagon in the City mesh.
function ventilator(f, p) {
  const [x, z] = spot(f, 73.4, 4.25), n = 8, r = 2.32, half = Math.tan(Math.PI / n);
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) * 2 * Math.PI) / n, pen = offset(p, x, 0, z, t);
    panel(pen, 0, 32.4, r, 2 * r * half, 10, 0x5a4c42);
    if (!far(f)) for (let k = 0; k < 5; k++) pen.box(0, 39 + k * 0.62, r + 0.05, 1.45, 0.16, 0.3, 0x3f3832);
    pen.box(0, 42.3, r, 2 * (r + 0.3) * half, 0.35, 0.6, 0x4b423a);
    let [a, y] = [r + 0.3, 42.6];
    for (const [A, Y] of [[2.05, 43.7], [1.3, 44.6], [0.55, 45.15], [0.12, 45.6]]) {
      pen.form([[-a * half, y, a], [a * half, y, a], [A * half, Y, A], [-A * half, Y, A]], 0, copper, Y - y < a - A ? "plan" : "wall");
      [a, y] = [A, Y];
    }
  }
  p.column(x, 45.4, z, 0.62, 0.9, copper);
  p.column(x, 46.2, z, 0.2, 5.4, 0x5d6661);
  p.column(x, 51.5, z, 0.42, 0.42, 0x5d6661);
}

// The 2026 photograph shows clay tile where the older views have slate.
function clayRoof(f, p) {
  // From a distance the tile tone on the City roof is enough.
  if (!f.roof || far(f)) return;
  const [x, z] = spot(f, 0, 0), [vx, vz] = spot(f, 73.4, 4.25);
  for (const tri of f.roof) {
    const local = tri.map(([X, Y, h]) => [(X - f.X) * f.u + (Y - f.Y) * f.v, (X - f.X) * f.v - (Y - f.Y) * f.u, h]);
    if (local.every((q) => Math.hypot(q[0] - x, q[1] - z) < 9.1)) continue;
    if (local.every((q) => Math.hypot(q[0] - vx, q[1] - vz) < 3.2)) continue;
    seamedPlane(f, p, local, () => ({ tone: tile, spacing: 0.92, seam: groove, lip: 0xc67850 }));
  }
}

// Granite steps between brick cheeks, filling the raised island that the
// City sidewalk outline leaves in front of the tower.
function steps(f, p) {
  const pen = wall(f, p, [-19.3, 4.6], [-19.3, -7.1]), mid = pen.w / 2;
  const n = 7, floor = Math.min(1.6, f.rise ? f.rise(...spot(f, -19.5, -1)) : 1.5), rise = (landing - floor) / n;
  const depth = 0.92;
  for (let i = 0; i < n; i++)
    pen.box(mid, floor - 1, -(i * depth) - (12 - i * depth) / 2, pen.w - 2.4, 1 + rise * (i + 1), 12 - i * depth, i % 2 ? 0xb1aea6 : 0xa9a69e);
  for (const s of [-1, 1]) {
    const x = mid + s * (mid - 0.65), half = 0.72;
    block(pen, x - half, x + half, floor - 1.2, landing + 0.55, -5.2, 0.35);
    pen.box(x, landing + 0.55, -2.45, 1.85, 0.36, 5.9, stone);
    block(pen, x - half, x + half, floor - 1.2, landing + 2, -13.5, -5.2);
    pen.box(x, landing + 2, -9.4, 1.85, 0.36, 8.6, stone);
  }
}

export function drawLampoon(f, p) {
  if (f.row !== 6363) return false;
  // The angled returns share one drawing so the parapets meet at their corners.
  if (!f.front) return true;
  tower(f, p);
  steps(f, p);
  const south = wall(f, p, [4.2, -8.3], [23.2, -8.7]), southeast = wall(f, p, [64.3, -8.75], [84.7, -8.25]);
  gable(f, south, [0, 26.4], [9, 35.8], [19, 23.3], "1876");
  gable(f, southeast, [0, 18.7], [10.7, 36.1], [20.4, 22.6], "1909");
  const northwest = wall(f, p, [21.9, 10.45], [3.1, 7.85]), northeast = wall(f, p, [83, 16.95], [62.9, 15.35]);
  gable(f, northwest, [0, 23.3], [9.9, 35.8], [18.9, 26.4], null);
  gable(f, northeast, [0, 22.6], [9.7, 36.1], [20.1, 19], "1876");
  lowLight(f, south, 9, 4.4, 4, 3.9, 3);
  lowLight(f, southeast, 10.5, 4.4, 4, 3.9, 3);
  lowLight(f, northeast, 9.8, 4.4, 4, 3.9, 3);
  // Side entrance on Bow Street. A sign hides most of it in the 2017 view,
  // so the pattern repeats the front door.
  panel(northwest, 11.6, 0.8, 0.13, 4.4, 8.2, stone);
  panel(northwest, 11.6, 0.8, 0.17, 3, 7.3, red);
  panel(northwest, 11.6, 0.9, 0.2, 2.5, 7, purple);
  for (const [y, h] of [[0.9, 4.4], [7.9, 4.4]]) northwest.form([[10.35, y], [12.85, y], [11.7, h], [11.5, h]], 0.23, yellow);
  disk(northwest, 11.6, 4.4, 0.26, 0.42, red, 16);
  range(f, p, [23.2, -8.85], [64.3, -8.75], [
    [[27.3, -7.6], [34.6, -7.5]], [[40.2, -7.4], [47.4, -7.3]], [[53.1, -7.5], [60.4, -7.4]],
  ], 7);
  range(f, p, [62.9, 15.35], [21.9, 11.35], [
    [[58.9, 14], [51.6, 13.2]], [[46.3, 12.4], [39, 11.6]], [[33.5, 11.1], [26.2, 10.3]],
  ], 9);
  eastEnd(f, p);
  ventilator(f, p);
  clayRoof(f, p);
  return true;
}
