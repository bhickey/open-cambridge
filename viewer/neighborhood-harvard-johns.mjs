// The Chapel is a complete City mesh. The gable and drum, not the parcel
// center or the street line, determine the panes, roof bands and louvers.
import {
  at,
  close,
  pair,
  centres,
  offset,
  panel,
  stair,
  archTrim,
  arched,
  disk,
  rail,
  granite,
  black,
  ledge,
  doorway,
} from "./neighborhood-harvard-joinery.mjs";
import { lancet } from "./neighborhood-harvard-chapel.mjs";

// Warm mottled masonry, buff dressings and red stone at the spire. See
// walk/st-johns-memorial-chapel.md for the four exterior views.
const wall = 0xb49d83,
  lightStone = 0xe0c9a5,
  returnStone = 0xb8a185,
  ash = 0x453935,
  cap = 0xc9b38f,
  roseStone = 0x985e4b;
const quartz = [0xb5a18a, 0xc7b898, 0x968c79, 0xc49f7e, 0xc6ae8b, 0x998a77, 0xb7a891, 0xb59574, 0xc3b295];
export const johns = {
  8355: {
    id: "288-15",
    sourcePeak: 121.13,
    sourceHeight: 136.1,
    sourceDate: "2010-04-14",
    sourceParcels: "[[4104,100]]",
    name: "St. John’s Memorial Chapel",
    tone: wall,
    kind: "stone",
    use: "academic",
    bearing: 186.51,
    frontWidth: 20.58,
    upper: true,
    section: true,
    floors: 1,
    blank: true,
    roof: 0x494b50,
    crown: [56.3, 0xcbbda2, "stone"],
    seams: true,
    minH: 4,
  },
};

// Shallow random rubble. Short, offset courses and small split ends make
// the stone joints legible without creating a box for every stone.
const stone = [0x8d7964, 0xad987e, 0x807460, 0xa68a78, 0xa9977c, 0x847560, 0x97866d];
export function ledgestone(f, p, left, right, y, h, z = 0.039, rake = 0, colors = f.row === 8355 ? quartz : stone) {
  if (!f.fine || right - left < 1.24 || h < 0.43) return;
  let state = (Math.round((left + y * 1.04 + right * 0.56) * 4713) ^ f.row) >>> 0;
  const roll = () => (state = (Math.imul(16807, state) + 47) >>> 0) / 4294967296;
  const t = f.mobile || f.dist > 124 ? 1.68 : 1;
  for (let r = y; r < y + h - 0.419;) {
    const rise = Math.min(h + y - r, (0.567 + 0.644 * roll()) * t);
    const slope = (r + rise - y) * rake;
    const end = right - slope;
    for (let a = left + slope; a < end - 0.5;) {
      const span = Math.min(end - a, (1.292 + 2.181 * roll()) * t),
        s = Math.min(0.213, span * 0.228);
      const c = colors[Math.floor(roll() * colors.length)];
      if (roll() < 0.789)
        p.form(
          [
            [a, r + 0.063],
            [a + span - s, r + 0.061],
            [a + span - 0.051, r + rise * 0.42],
            [a + span - 0.068, r + rise - 0.062],
            [a + s, r + rise - 0.064],
            [a, r + rise * 0.613],
          ],
          z,
          c,
        );
      a += span;
    }
    r += rise;
  }
}

function rose(p, x, y, z, r, tone = lightStone) {
  disk(p, x, y, z, r, tone, 48);
  disk(p, x, y, z + 0.013, r * 0.844, 0x313035, 48);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const u = x + Math.sin(a) * r * 0.518,
      v = y + Math.cos(a) * r * 0.518;
    disk(p, u, v, z + 0.023, r * 0.269, tone, 16);
    disk(p, u, v, z + 0.036, r * 0.184, 0x444950, 16);
  }
  disk(p, x, y, z + 0.057, r * 0.321, tone, 16);
  disk(p, x, y, z + 0.071, r * 0.217, 0x2c3640, 16);
}

function triplet(f, p, x) {
  const r = 5.236,
    bottom = 10.244,
    head = 23.472,
    rise = 7.694;
  arched(p, x, head, 0.134, r, rise, bottom, lightStone, true);
  archTrim(p, x, head, 0.163, r, rise, 0.628, returnStone, true);
  for (const [k, a] of centres(3, x, 3.258).entries()) {
    const t = k === 1 ? 24.372 : 22.841;
    arched(p, a, t, 0.218, 1.25, 2.318, bottom + 0.17, 0x282c31, true);
    archTrim(p, a, t, 0.243, 1.25, 2.318, 0.24, cap, true);
    for (const d of pair) p.box(a + 1.358 * d, bottom, 0.188, 0.218, t - bottom, 0.192, cap);
    if (f.fine)
      for (let i = 0; i < 9; i++) {
        const y = bottom + 0.177 + ((t - bottom - 0.233) * i) / 9;
        const col = [0x403941, 0x25323b, 0x3d4145, 0x4b3836, 0x38334a][(k + i) % 5];
        panel(p, a, y, 0.254, 2.175, (t - bottom - 0.233) / 9 - 0.139, col);
        if (close(f)) p.box(a, y, 0.264, 0.055, (t - bottom - 0.233) / 9, 0.041, black);
      }
  }
  for (const d of pair) {
    rose(p, x + 2.19 * d, 26.041, 0.273, 1.193);
    p.box(x + d * (r + 0.316), bottom, 0.248, 0.668, head - bottom, 0.423, lightStone);
  }
  rose(p, x, 28.309, 0.269, 1.442);
  for (const d of pair) p.box(x + d * 1.609, bottom, 0.257, 0.32, 13.71, 0.231, lightStone);
  ledge(p, x, 9.173, 11.995, 1.231, lightStone, 0.965);
}

function west(f, p) {
  const { w, h } = f,
    x = 18.076;
  ledgestone(f, p, 0, w, 1.446, 14.273);
  ledgestone(f, p, 0, w, 15.756, 25.947, 0.037, 0.681);
  for (const d of pair) {
    const a = d < 0 ? 0.218 : w - 0.191;
    rail(p, a, 15.809, x, 41.741, 0.159, 0.746, 0.531, returnStone);
    rail(p, a, 16.12, x, 42.12, 0.344, 0.32, 0.615, ash);
    for (const k of [1.529, 8.381, 14.334]) ledge(p, x + d * 9.721, k, 6.943, 0.41, returnStone);
  }
  triplet(f, p, x);
  for (const d of pair) {
    const b = x + d * 4.691;
    p.box(b, 1.824, 0.268, 2.077, 7.51, 0.729, lightStone);
    p.box(b, 1.078, 0.36, 2.281, 0.89, 0.925, cap);
  }
  stair(f, p, x, 1.761, 11.866, 3.852, true);
  doorway(p, f, x, 1.761, 7.185, 7.13, 0x653323, lightStone, 2);
  if (f.fine) {
    for (let i = 0; i < 16; i++)
      p.box(x + (i - 7.5) * 0.442, 1.798, 0.428, 0.408, 7.056, 0.065, i % 3 ? 0x6c3424 : 0x7b3d28);
    for (const d of pair) {
      const a = x + d * 3.28;
      for (const y of [3.04, 6.83]) {
        p.box(a - d * 0.94, y, 0.512, 2.14, 0.124, 0.093, ash);
        for (const k of pair) rail(p, a - d * 0.48, y, a - d * 1.13, y + k * 0.472, 0.517, 0.088, 0.071, ash);
      }
      p.box(x + d * 0.275, 4.89, 0.512, 0.114, 0.86, 0.152, black);
      p.box(x + d * 6.19, 6.57, 0.302, 0.655, 2.63, 0.468, ash);
      p.box(x + d * 6.19, 6.72, 0.553, 0.464, 2.33, 0.085, 0xe4d9bc);
    }
  }
  // Wide granite step looks onto the existing stone court.
  p.apron?.(
    [
      [x - 6, 3.385],
      [x + 6, 3.385],
      [x + 6, 11.89],
      [x - 6, 11.89],
    ],
    0xcac1ae,
  );
}

// The municipal mesh ends at the stone point. Both long views show a
// narrow dark cross above a ringed metal neck. Keep the terminal within
// the 136.1-foot catalog height. Its proportions are illustrative.
function finial(p, [x, y, z]) {
  const iron = 0x343330;
  for (const [lift, width, h, tone] of [
    [-2.03, 1.71, 2.15, 0x946047], [-0.62, 1.91, 0.32, iron], [-0.32, 1.36, 2.11, 0x786256],
    [1.69, 1.99, 0.37, iron], [1.99, 1.29, 0.61, 0x585149], [2.51, 0.85, 0.85, iron],
    [3.22, 0.61, 2.11, 0x443d35], [4.78, 0.87, 0.31, iron], [5.03, 0.22, 9.79, iron],
  ]) p.column(x, y + lift, z, width, h, tone);
  for (const d of pair) {
    p.box(x + 1.02 * d, y + 1.46, z, 0.31, 0.84, 0.39, iron, 0.31 * d);
    p.box(x, y + 1.46, z + 1.04 * d, 0.39, 0.84, 0.31, iron, 0.31 * d, Math.PI / 2);
  }
  p.box(x, y + 11.35, z, 4.28, 0.23, 0.23, iron);
  p.column(x, y + 11.13, z, 0.47, 0.62, iron);
}

// Scattered pale blocks on the taper, following the two measured edges
// of each face. Avoid the five red stone belts and their narrow returns.
function spireStone(f, p, along, bands) {
  if (!f.fine) return;
  const step = f.mobile ? 1.75 : 1.19;
  for (let j = 0; j < 40; j++) {
    const h = 67.15 + j * step;
    if (h > 114) break;
    if (bands.some(([a, b]) => h + step > a && h < a + b)) continue;
    const [x, , z] = along(0, h + 0.51 * step), [u, , v] = along(1, h + 0.51 * step);
    const length = Math.hypot(u - x, v - z), turn = Math.atan2(z - v, u - x);
    const n = Math.ceil(length / (j % 3 === 0 ? 1.91 : 2.63));
    for (let i = 0; i < n; i++) {
      const k = 17 * i + 11 * j + Math.abs(Math.round(7 * (x + z)));
      if (k % 5 === 0) continue;
      const t = (i + 0.5) / n;
      p.box(x + (u - x) * t, h + 0.08, z + (v - z) * t, length / n - 0.096, step - 0.14, 0.186, quartz[k % quartz.length], 0, turn);
    }
  }
}

// Existing spire faces are extremely steep and end up in wallPlanes
// alongside the vertical walls. Interpolate on each triangle separately,
// keeping the off-center summit and every unequal face of the drum.
function towerBands(f, p) {
  if (!f.walls) return;
  const bands = [[69.61, 1.92], [87.13, 1.79], [99.44, 1.58], [106.09, 1.47], [114.14, 2.93]];
  let tip;
  for (const [tri] of f.walls) {
    if (!tri.some((t) => t[2] > 120)) continue;
    const [t, a, b] = tri.map(point => towerPoint(f, point)).sort((u, v) => v[1] - u[1]);
    if (Math.min(a[1], b[1]) < 65.9) continue;
    tip = t;
    const along = (end, h) => {
      const c = end === 0 ? a : b;
      const k=(t[1]-h)/(t[1]-c[1]);
      return [t[0] + (k + 0.008) * (c[0] - t[0]), h, t[2] + (k + 0.008) * (c[2] - t[2])];
    };
    const axis = Math.abs(a[0] - b[0]) > Math.abs(a[2] - b[2]) ? "wall" : "side";
    for (const [y, h] of bands)
      p.form([along(0, y), along(1, y), along(1, y + h), along(0, y + h)], 0, roseStone, axis);
    spireStone(f, p, along, bands);
  }
  if (tip) finial(p, tip);
}

function towerPoint(f, [x, y, h]) {
  return [(x - f.X) * f.u + (y - f.Y) * f.v, h, (x - f.X) * f.v - (y - f.Y) * f.u];
}

// The west stair turret has fifteen unequal roof pieces. Its striped
// cap and the shoulders beneath the main spire read as stone, unlike the
// striped slate over the nave. Fit the finish directly on those pitches.
function stairTurret(f, p) {
  if (!f.roof) return;
  let tip;
  for (const tri of f.roof) {
    const path = tri.map(point => towerPoint(f, point));
    const low = Math.min(...path.map(q => q[1])), high = Math.max(...path.map(q => q[1]));
    const small = low > 47.2 && low < 47.4 && high > 56 && high < 56.2;
    if (!small && (low < 56.35 || high > 66.8)) continue;
    const finish = (outline, lift, tone) => p.form(outline.map(([x, y, z]) => [x, y + lift, z]), 0, tone, "plan");
    finish(path, 0.066, small ? 0xb8a085 : 0xb7aa91);
    if (!small) {
      if (f.fine) {
        for (let k = 0; k < 8; k++) {
          const y = 56.44 + 1.26 * k;
          if (high < y + 0.09 || low > y + 1.03) continue;
          const course = trimSlope(trimSlope(path, y, true), y + 1.12, false);
          if (course.length > 2) finish(course, 0.121, quartz[(k + Math.round(Math.abs(path[0][0]))) % quartz.length]);
        }
      }
      continue;
    }
    tip = path.find(p => p[1] > 56);
    for (const [start, end] of [[47.28, 47.99], [50.92, 51.79], [53.86, 56.14]]) {
      const ring = trimSlope(trimSlope(path, start, true), end, false);
      if (ring.length > 2) finish(ring, 0.119, roseStone);
    }
    // Dry courses at the springing of the cap.
    const [a, b] = path.filter(point => point[1] < 48);
    const turn = Math.atan2(a[2] - b[2], b[0] - a[0]), length = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const q = offset(p, (a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2, turn);
    for (const [y, h, d, c] of [[44.78, 0.19, 0.29, returnStone], [46.53, 0.26, 0.29, cap], [46.79, 0.46, 0.56, lightStone]])
      q.box(0, y, 0, length + 0.16, h, d, c);
    // Stagger the two slit windows on different measured faces.
    const mid = (a[0] + b[0]) / 2;
    if (a[2] > -15 && mid > -8.4 && mid < -8.2) turretSlit(q, 33.9);
    if (a[2] > -12 && mid > -6.1 && mid < -5.8) turretSlit(q, 13.3);
    if (!f.fine || a[2] < -18.7 || b[2] < -18.7) continue;
    ledgestone(f, q, -length / 2, length / 2, 0.95, 43.77, 0.054);
  }
  if (!tip) return;
  const [x, y, z] = tip;
  p.column(x, y - 0.24, z, 0.38, 1.91, ash);
  p.box(x, y + 1.03, z, 1.59, 0.25, 0.23, ash, 0, 0.65);
}

function turretSlit(q, h) {
  q.box(0, h - 0.38, 0.1, 1.78, 5.15, 0.3, lightStone);
  q.box(0, h, 0.26, 1.09, 4.31, 0.12, ash);
  q.box(0, h + 0.22, 0.33, 0.69, 3.96, 0.078, 0x252a2b);
  q.box(0, h - 0.39, 0.23, 1.83, 0.29, 0.58, cap);
}

function trimSlope(input, y, above) {
  const result = [];
  let a = input[input.length - 1];
  for (const b of input) {
    const A = above ? a[1] >= y : a[1] < y,
      B = above ? b[1] >= y : b[1] < y;
    if (A !== B) {
      const u = (y - a[1]) / (b[1] - a[1]);
      result.push([a[0] + u * (b[0] - a[0]), y, a[2] + u * (b[2] - a[2])]);
    }
    if (B) result.push(b);
    a = b;
  }
  return result;
}

// The upper band of pale slate has a narrow dark break. Clip both bands
// to the unequal pitches on either side of the ridge.
function slateStripes(f, p) {
  if (!f.roof) return;
  const bands = [
    [23.12, 27.94],
    [32.98, 33.98],
    [34.76, 37.85],
  ];
  if (f.fine) for (let j = 1; j <= 22; j++) bands.push([15.88 + j * 1.11, 15.952 + j * 1.11]);
  for (const tri of f.roof) {
    if (tri.some(([, , h]) => h > 42) || !tri.some(([, , h]) => h > 28)) continue;
    const path = tri.map(([X, Y, h]) => [
      (X - f.X) * f.u + (Y - f.Y) * f.v,
      h,
      (X - f.X) * f.v - (Y - f.Y) * f.u,
    ]);
    if (path.some(([x]) => x > 46.651)) continue;
    for (const [a, b] of bands) {
      if (tri.every(([, , h]) => h > b) || tri.every(([, , h]) => h < a)) continue;
      const line = b - a < 0.2;
      const ring = trimSlope(trimSlope(path, a, true), b, false);
      if (ring.length < 3) continue;
      const area = ring.reduce((v, [x, , z], i) => {
        const [u, , w] = ring[(i + 1) % ring.length];
        return v + x * w - z * u;
      }, 0);
      if (Math.abs(area) < 0.004) continue;
      p.form(
        ring.map(([x, y, z]) => [x, y + (line ? 0.113 : 0.067), z]),
        0,
        line ? 0x393e42 : 0x84887b,
        "plan",
      );
    }
  }
}

function louvers(f, p, x, y) {
  const r = 1.963,
    q = y + 7.922;
  arched(p, x, q, 0.157, r, 3.753, y, 0x241f1c, true);
  archTrim(p, x, q, 0.268, r, 3.753, 0.579, lightStone, true);
  if (f.fine) archTrim(p, x, q, 0.284, r + 0.617, 4.382, 0.237, ash, true);
  for (const d of pair) p.box(x + d * (r + 0.247), y, 0.24, 0.57, 7.964, 0.437, lightStone);
  const count = 4;
  for (let j = 0; j < count; j++) {
    const k = j / count;
    p.box(
      x,
      y + 0.381 + 9.36 * k,
      0.297,
      r * (k > 0.73 ? 1.555 : 1.77),
      1.672,
      0.253,
      j % 2 ? 0x676853 : 0x747462,
    );
  }
  ledge(p, x, y - 0.427, 5.367, 0.463, cap, 0.965);
}
function tower(f, p, start = 0) {
  const { w, h, base } = f,
    x = w / 2;
  ledgestone(f, p, 0, w, 0, h);
  const full = w > 16.35;
  for (const d of pair) {
    const a = x + d * (x - 1.05);
    p.box(a, start, 0.546, 1.977, 54.995 - base - start, 1.239, cap);
    p.box(a, start, 0.355, 2.489, 26.338 - base - start, 0.918, returnStone);
    if (f.fine)
      for (let k = Math.ceil((base + start) / 2.34); k < 23; k++)
        p.box(a, k * 2.34 - base, 1.171, 1.954, 0.09, 0.051, wall);
  }
  for (const a of full ? centres(2, x, w > 15 ? 6.325 : 5.219) : [x]) louvers(f, p, a, 40.144 - base);
  for (const [y, c] of [
    [37.785, returnStone],
    [54.478, ash],
    [55.202, lightStone],
  ])
    if (y > base) ledge(p, x, y - base, w + 0.425, 0.68, c, 1.334);
  if (!base) {
    ledge(p, x, 18.428, w, 0.589, cap);
    if (f.front) {
      for (const d of pair) ledge(p, x + d * 8.02, 2.592, 4.51, 0.589, cap);
    } else ledge(p, x, 2.592, w, 0.589, cap);
    if (f.front) {
      towerBands(f, p);
      stairTurret(f, p);
      slateStripes(f, p);
      for (const d of pair) {
        const a = x + d * 6.152;
        rail(p, a, 30.509, x, 39.206, 0.248, 0.685, 0.557, cap);
        p.box(a, 1.107, 0.477, 1.183, 29.756, 1.269, returnStone);
        p.box(a, 0.998, 0.682, 1.512, 3.277, 1.693, lightStone);
      }
      // The Brattle Street portal has a deeply stepped pointed arch.
      arched(p, x, 9.23, 0.213, 4.91, 6.86, 0.12, 0x312622, true);
      for (const [r, z, w, c] of [[4.93, 0.329, 0.39, cap], [4.56, 0.375, 0.34, returnStone], [4.25, 0.421, 0.33, lightStone]]) {
        archTrim(p, x, 9.23, z, r, 1.397 * r, w, c, true);
        for (const s of pair) p.box(x + s * (r + w / 2), 0.18, z - 0.11, w, 9.05, 0.22, c);
      }
      arched(p, x, 9.21, 0.27, 3.99, 5.5, 0.25, 0x45332b, true);
      if (f.fine) for (let j = 0; j < 18; j++) {
        const a = x + (j - 8.5) * 0.428;
        const rise = 5.41 * Math.sqrt(Math.max(0, (4 - (1 + Math.abs(a - x) / 3.99) ** 2) / 3));
        p.box(a, 0.25, 0.293, 0.397, 8.85 + rise, 0.047, j % 3 ? 0x573329 : 0x623729);
      }
      p.box(x, 0.24, 0.324, 0.092, 13.58, 0.061, ash);
      for (const a of centres(2, x, 3.58)) {
        p.box(a, 2.89, 0.391, 2.87, 0.128, 0.093, black);
        p.box(a, 7.63, 0.391, 2.87, 0.128, 0.093, black);
      }
      ledge(p, x, 20.4, 10.96, 0.54, cap, 0.889);
      disk(p, x, 27.63, 0.249, 3.12, lightStone);
      disk(p, x, 27.63, 0.266, 2.644, 0x565650);
      disk(p, x, 27.63, 0.283, 2.446, 0x626367);
    } else if (w > 10.7) lancet(f, p, x, 22.7, 28.915, 0.622, 0.798, 1);
  }
}

function aisles(f, p) {
  const { w, h } = f,
    x = w / 2;
  ledgestone(f, p, 0, w, 1.314, h - 1.396);
  p.box(x, 0.946, 0.175, w, 0.688, 0.634, returnStone);
  ledge(p, x, h - 0.323, w, 0.356, cap);
  const count = w > 24 ? 3 : w > 16 ? 2 : 1;
  const bay = w / count;
  const screen = w > 12 && w < 13 && h > 18;
  if (w > 6 && h > 11) {
    for (const a of centres(count, x, bay)) {
      const y = screen ? 4.227 : 4.5;
      lancet(f, p, a, y, h - 4.699, screen ? 2.171 : 1.498, screen ? 3.641 : 2.866, screen ? 2 : 1);
    }
    for (const a of centres(count + 1, x, (w - 1.366) / count)) {
      p.box(a, -0.23, 0.491, 1.435, h - 2.26, 1.064, returnStone);
      p.box(a, h - 2.71, 0.588, 1.699, 0.384, 1.349, cap);
      p.box(a, 1.36, 0.782, 1.612, 1.958, 1.615, cap);
    }
  }
}

export function drawJohns(f, p) {
  if (f.row !== 8355) return false;
  if (f.front) tower(f, p);
  else if (f.base >= 58) {
    f.tone = wall;
    if (f.w > 3.75) ledge(p, f.w / 2, f.h - 0.59, f.w + 0.193, 0.352, returnStone);
  } else if (f.base > 39 && f.w > 19) {
    for (const a of centres(2, f.w / 2, 6.145)) louvers(f, p, a, 0.146);
  } else if (f.base > 20 && f.h > 31) tower(f, p);
  else if (f.base) return true;
  else if (at(f, 276.51) && f.w > 34) west(f, p);
  else if (f.h > 51) tower(f, p);
  else aisles(f, p);
  return true;
}
