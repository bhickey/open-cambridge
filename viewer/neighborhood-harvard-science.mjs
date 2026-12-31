// Harvard's Science Center, north of the Yard. The City has no matched model
// for this footprint. The terraces, lecture hall fan, flues and domes follow
// the 2021 USGS laser survey. Geometry keeps the City's single-height block.
import { offset, panel, stroke } from "./neighborhood-harvard-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";

const concrete = 0x9b9690, pale = 0xaca79f, umber = 0x50444a, seam = 0x3d3439, white = 0xe9e8e3;
const glass = 0x3b4250, sky = 0x7d98a3, channel = 0xa9c4bf, steel = 0x40363a, silver = 0xb9bdc0, dark = 0x26282b;

// Survey feet. The long axis runs 15.7 degrees north of east.
const center = [-1269.85, -565.15], angle = (15.7 * Math.PI) / 180;
const A = Math.cos(angle), N = Math.sin(angle);
const ring = "[[[-10899,-4708,-10867,-4822,-10878,-4825,-10945,-4844,-10921,-4929,-10845,-4908,-10747,-5256,-10609,-5747,-10581,-5843,-10534,-6011,-10492,-6161,-10484,-6190,-10412,-6445,-10409,-6457,-10389,-6525,-12004,-6980,-12419,-7097,-12497,-6820,-12712,-6880,-12694,-7069,-12839,-7110,-12968,-7078,-13030,-7062,-13557,-6928,-13546,-6883,-13564,-6880,-13686,-6899,-13717,-7021,-13925,-6968,-13895,-6852,-13922,-6832,-13993,-6777,-13991,-6768,-14007,-6764,-14018,-6807,-14092,-6788,-14159,-6771,-14702,-6633,-14793,-6610,-14805,-6607,-14836,-6497,-14756,-6368,-14853,-6023,-14927,-6044,-14979,-5857,-15008,-5756,-14804,-5698,-14909,-5325,-14442,-5193,-14464,-5115,-14400,-5097,-14378,-5175,-14212,-5128,-14234,-5049,-14169,-5030,-14147,-5109,-13986,-5064,-14007,-4989,-13935,-4969,-13914,-5044,-13756,-4999,-13777,-4925,-13702,-4904,-13681,-4978,-13522,-4933,-13543,-4859,-13469,-4839,-13448,-4913,-13290,-4868,-13311,-4793,-13238,-4772,-13217,-4847,-13060,-4803,-13080,-4731,-13008,-4711,-12988,-4783,-12872,-4750,-12831,-4738,-12851,-4666,-12776,-4645,-12756,-4717,-12595,-4672,-12616,-4598,-12546,-4579,-12525,-4652,-12367,-4608,-12388,-4536,-12311,-4514,-12290,-4586,-12132,-4542,-12152,-4470,-12083,-4451,-12063,-4522,-11903,-4477,-11925,-4402,-11852,-4381,-11830,-4457,-11672,-4412,-11693,-4340,-11620,-4319,-11599,-4391,-11442,-4347,-11462,-4275,-11387,-4254,-11367,-4326,-11211,-4282,-11231,-4212,-11161,-4193,-11141,-4262,-11033,-4232],[-12320,-5388,-12235,-5690,-12026,-5631,-11864,-6207,-11146,-6004,-11169,-5922,-11217,-5754,-11253,-5625,-11287,-5505,-11335,-5334,-11375,-5194,-11583,-5253,-11648,-5271,-11977,-5364,-11989,-5321,-11387,-5151,-11410,-5069,-11387,-5062,-11411,-4976,-12361,-5243]]]";

export const science = {
  8498: {
    id: "266-18", name: "Harvard Science Center", tone: concrete, kind: "concrete", use: "civic", floors: 9,
    bearing: 164.3, frontWidth: 210.8, upper: true, section: true, blank: true, groundSection: "piers", minH: 3, minW: 1.5,
    ring, sourceParcels: "[[5982,76.1737],[6552,23.8263]]", sourceDate: null, sourceHeight: 135.9, sourcePeak: null,
    requiresTerrain: true, replacesPilot: true, height: 118, keepSummerRoof: true, fittedFallback: shell, roof: 0x9c978d,
    exteriorSource: {
      label: "Wikimedia Commons · Gunnar Klack, 2 April 2014",
      url: "https://commons.wikimedia.org/wiki/File:Harvard-Science-Center-Josep-Lluis-Sert-Apr-2014.jpg",
    },
    exteriorNote: "The City map gives one height for the whole block. The stepped tower, lecture halls and rooftop equipment here follow a 2021 laser survey. Photographs guide the plaza sides. Windows facing north, east and into the courtyard are estimates.",
  },
};

// Roof levels, in feet above the seated base.
const lobby = 15.1, left = -12.2, right = 43.6, south = -146.7, bar = 30.2, north = 91.5;
const terraces = [[south, -116.4, 40.7], [-116.4, -87.2, 53.3], [-87.2, -57, 66.1], [-57, -27, 78.9], [-27, 3, 91.7]];
const wing = [
  [-204, -168, 52.9], [-168, -129, 78], [-129, -109, 62.3], [-109, left, 78.9],
  [right, 84, 78.9], [84, 122, 97], [122, 153, 62.4], [153, 198.7, 100.5],
];
const shafts = [-152.1, -128.1, -104.3, -80.2, -56, -31.9, -8, 15.9, 40.1, 64.1, 88.1, 112.1, 136.1, 160.2, 183.9];
const shaftTop = (i) => (i < 2 || i > 9 ? 58.5 : 75.6);

// The lecture halls fan out from one point under the entrance box.
const pivot = [-138, -88], crest = 77;
const outer = [[-53, -136.6], [-37, -125], [-30, -86], [-36, -49], [-55, -18], [-82, 5], [-118, 18], [-155, 19], [-190, 5], [-218, -18], [-228.6, -35]];
const inner = outer.map(([a, n], i) => {
  if (!i) return [-117.2, -99.7];
  if (i === outer.length - 1) return [-156, -72];
  const r = Math.hypot(a - pivot[0], n - pivot[1]);
  return [pivot[0] + ((a - pivot[0]) * 20) / r, pivot[1] + ((n - pivot[1]) * 20) / r];
});
const between = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const reach = ([a, n]) => Math.hypot(a - pivot[0], n - pivot[1]);
const ridge = inner.map((p, i) => between(p, outer[i], (crest - reach(p)) / (reach(outer[i]) - reach(p))));
const fanHeight = (r) => (r < crest ? 13.6 + ((r - 20) * 6.7) / 57 : 20.3 - ((r - crest) * 5.1) / 32);

function plane([a, n, h], [b, m, k], [c, l, j]) {
  const area = (b - a) * (l - n) - (c - a) * (m - n);
  const u = ((k - h) * (l - n) - (j - h) * (m - n)) / area, v = ((b - a) * (j - h) - (c - a) * (k - h)) / area;
  return (s, t) => h + (s - a) * u + (t - n) * v;
}

function shell(b) {
  const s = science[8498];
  if (b[4] !== 8498 || b[0] !== s.id || b[2] !== "BLDG" || b[6] || b[1] !== s.sourceHeight ||
    JSON.stringify(b[3]) !== ring || JSON.stringify(b[5]) !== s.sourceParcels) return;
  const axis = { vertices: [...center, 0, center[0] + 100 * A, center[1] + 100 * N, 0], floor: 0 };
  const rect = (l, r, s, n, h, foot = 0) => [[[l, s], [r, s], [r, n], [l, n]], typeof h === "function" ? h : () => h, foot];
  const parts = [];
  // Ground floor, set back under the terraces, then everything carried on it.
  parts.push([rect(left + 5, 193, south + 13, -76, lobby), rect(left + 5, right, -76, bar, lobby)]);
  parts.push([
    ...terraces.map(([s, n, h]) => rect(left, right, s, n, h, lobby)),
    rect(left, right, 3, 60, 118), rect(left, right, 60, north, 90.1),
    rect(right, 198.6, south, -76, 27.6, lobby),
  ]);
  parts.push([rect(139.9, 198.6, -76, bar, 53.3)]);
  parts.push(wing.map(([l, r, h]) => rect(l, r, bar, north, h)));
  parts.push([rect(right, 65.3, -76, -16.2, (a) => 24.5 - (a - right) * 0.4)]);
  parts.push([rect(right, 139.9, 22.5, bar, (a, n) => 20.3 + (n - 22.5) * 0.55)]);
  parts.push([rect(-225.2, -204, 22.5, 40, 14.7), rect(-225.2, -204, 40, 52.4, 51.5, 24)]);
  parts.push([rect(-217.5, left, -18, 22.5, 14.6), rect(-46, left, -117.9, -18, 14.6)]);
  parts.push([rect(-204, -38, 22.5, bar, (a, n) => 20.3 + (n - 22.5) * 0.55), rect(-38, left, -18, bar, (a, n) => 16.5 + (n + 18) * 0.16)]);
  shafts.forEach((a, i) => parts.push([rect(a - 3.6, a + 3.6, north, 99.1, shaftTop(i))]));
  const fan = [];
  for (let i = 1; i < outer.length; i++) for (const [near, away] of [[inner, ridge], [ridge, outer]]) {
    const path = [near[i - 1], away[i - 1], away[i], near[i]], h = (q) => fanHeight(reach(q));
    // Neighbouring trusses differ slightly in length, so split each panel.
    for (const t of [[0, 1, 2], [0, 2, 3]]) {
      const tri = t.map((k) => path[k]);
      fan.push([tri, plane(...tri.map((q) => [...q, h(q)])), 0]);
    }
  }
  parts.push(fan);
  const out = { vertices: [], index: [], floor: 0 };
  for (const patches of parts) {
    const piece = courtShell(axis, 0, 0, 1, patches), at = out.vertices.length / 3;
    for (const v of piece.vertices) out.vertices.push(v);
    for (const i of piece.index) out.index.push(at + i);
  }
  return out;
}

function spot(f, a, n) {
  const x = center[0] + a * A - n * N - f.X, y = center[1] + a * N + n * A - f.Y;
  return [x * f.u + y * f.v, x * f.v - y * f.u];
}

// A pen along a wall in plan, left to right from outside.
function wall(f, p, from, to) {
  const [x, z] = spot(f, ...from), [X, Z] = spot(f, ...to), pen = offset(p, x, 0, z, Math.atan2(z - Z, X - x));
  pen.w = Math.hypot(X - x, Z - z);
  return pen;
}
const far = (f) => f.dist > (f.mobile ? 220 : 420);

function beam(pen, x, y, X, Y, deep, wide, color) {
  for (const s of [-1, 1]) pen.form([[x, y - deep, (s * wide) / 2], [X, Y - deep, (s * wide) / 2], [X, Y, (s * wide) / 2], [x, y, (s * wide) / 2]], 0, color);
  for (const d of [0, deep]) pen.form([[x, y - d, -wide / 2], [X, Y - d, -wide / 2], [X, Y - d, wide / 2], [x, y - d, wide / 2]], 0, color, "plan");
}

// Dark aggregate cladding with thin vertical joints.
function cladding(f, pen, x, X, y, Y, z = 0.12, pitch = 4.6) {
  panel(pen, (x + X) / 2, y, z, X - x, Y - y, umber);
  const n = Math.round((X - x) / pitch);
  if (f.fine) for (let i = 1; i < n; i++) panel(pen, x + ((X - x) * i) / n, y, z + 0.04, 0.12, Y - y, seam);
}

// Full glazing behind white concrete sun fins, used on every south front.
function fins(f, pen, x, X, y, Y, n) {
  const pitch = (X - x) / n;
  panel(pen, (x + X) / 2, y + 0.4, 0.1, X - x, Y - y - 3.2, glass);
  for (let h = y; h < Y - 6; h += 12.7) {
    pen.box((x + X) / 2, h + 8.1, 0.75, X - x, 0.5, 1.5, white);
    if (!far(f)) panel(pen, (x + X) / 2, h + 2.6, 0.15, X - x, 0.22, 0x9c3b35);
    if (h > y) pen.box((x + X) / 2, h - 1.6, 0.2, X - x, 2, 0.5, pale);
  }
  for (let i = 0; i <= n; i++) pen.box(x + pitch * i, y - 0.4, 1, 0.62, Y - y - 2.4, 2.1, white);
}

// One storey of precast infill between the exposed floor bands. Each cell is
// [start, end, kind] in feet, with g for glass and d for dark cladding.
function storey(f, pen, y, cells) {
  for (const [x, X, kind] of cells) {
    if (X - x < 0.6) continue;
    if (kind === "d") { cladding(f, pen, x, X, y + 3.4, y + 11.6); continue; }
    panel(pen, (x + X) / 2, y + 3.4, 0.1, X - x, 8.2, kind === "b" ? sky : glass);
    if (far(f)) continue;
    const n = Math.max(1, Math.round((X - x) / 2.9));
    for (let i = 0; i <= n; i++) pen.box(x + ((X - x) * i) / n, y + 3.4, 0.25, 0.34, 8.2, 0.5, white);
    if (f.fine) panel(pen, (x + X) / 2, y + 9.4, 0.16, X - x, 0.26, white);
  }
}
const repeat = (w, pattern, pitch) => {
  const n = Math.max(1, Math.round(w / pitch)), k = w / (n * pitch), out = [];
  for (let i = 0; i < n; i++) for (const [a, b, c] of pattern) out.push([(i * pitch + a) * k, (i * pitch + b) * k, c]);
  return out;
};
const flank = [[0.6, 9.8, "d"], [10.6, 14.2, "g"], [15, 18.6, "d"], [19.2, 29, "g"]];
const plain = [[0.5, 6.6, "d"], [7.2, 19.4, "g"], [20, 23.7, "d"]];

function tower(f, p) {
  // Each south front shows its top storey. The lowest shows two.
  terraces.forEach(([s, , h], i) => fins(f, wall(f, p, [left, s], [right, s]), 0.4, right - left - 0.4, h - (i ? 12.7 : 25.4), h, 8));
  fins(f, wall(f, p, [left, 3], [right, 3]), 0.4, right - left - 0.4, 105.3, 118, 8);
  panel(wall(f, p, [left, 3], [right, 3]), (right - left) / 2, 91.8, 0.12, right - left, 13, pale);
  for (const west of [true, false]) {
    for (let k = 0; k < 8; k++) {
      const y = 15.3 + 12.7 * k, start = k < 2 ? south : k < 6 ? terraces[k - 1][0] : 3, end = k > 4 ? 60 : bar;
      // Two lower storeys on the east side are behind the long plaza wing.
      if (!west && k < 1) continue;
      const pen = west ? wall(f, p, [left, end], [left, start]) : wall(f, p, [right, start], [right, end]);
      const cells = repeat(pen.w, flank, 29.6);
      storey(f, pen, y, cells);
      if (!far(f)) for (const h of [y + 0.05, y + 3.1]) panel(pen, pen.w / 2, h, 0.08, pen.w, 0.16, 0x857c70);
    }
  }
  // Back of the tower, above the laboratory bar.
  const back = wall(f, p, [right, 60], [left, 60]);
  storey(f, back, 91.8, repeat(back.w, plain, 28));
  storey(f, back, 104.4, repeat(back.w, plain, 28));
}

// Roof edges, so that each terrace reads as a shallow tray.
function copings(f, p) {
  const edge = (l, r, s, n, h, t = 1.1, tone = pale) => {
    for (const [from, to] of [[[l, s], [r, s]], [[r, s], [r, n]], [[r, n], [l, n]], [[l, n], [l, s]]]) {
      const pen = wall(f, p, from, to);
      pen.box(pen.w / 2, h - 0.2, -0.45, pen.w, t, 1, tone);
    }
  };
  for (const [s, n, h] of terraces) edge(left, right, s, n, h);
  edge(left, right, 3, 60, 118, 1.3);
  edge(right, 198.6, south, -76, 27.6);
  edge(139.9, 198.6, -76, bar, 53.3);
  for (const [l, r, h] of wing) if (h !== 78) edge(l, r, bar, north, h, 1.4);
}

function dome(f, p, a, n, r, foot, top) {
  const [x, z] = spot(f, a, n), sides = far(f) ? 12 : 24, half = Math.tan(Math.PI / sides), rings = far(f) ? 4 : 7;
  p.column(x, foot, z, 2 * r, top - r - foot, silver);
  for (let i = 0; i < sides; i++) {
    const pen = offset(p, x, 0, z, (2 * Math.PI * i) / sides);
    for (let j = 0; j < rings; j++) {
      const [t, T] = [j, j + 1].map((k) => (k * Math.PI) / 2 / rings);
      const [q, y, Q, Y] = [r * Math.cos(t), top - r + r * Math.sin(t), r * Math.cos(T), top - r + r * Math.sin(T)];
      pen.form([[-q * half, y, q], [q * half, y, q], [Q * half, Y, Q], [-Q * half, Y, Q]], 0, i % 2 ? silver : 0xaeb3b7, j > rings / 2 ? "plan" : "wall");
    }
  }
  if (!far(f)) p.column(x, top - r - 0.5, z, 2 * r + 0.6, 0.5, 0x8f9497);
}

function rooftop(f, p) {
  dome(f, p, 0, 26, 9.3, 118, 133.8);
  dome(f, p, 32, 27, 6.6, 118, 134.8);
  // Two broad white flues.
  for (const a of [-56, 64]) {
    const [x, z] = spot(f, a, 67);
    const [X, Z] = spot(f, a, 82.7), t = Math.atan2(X - x, Z - z), run = offset(p, x, 0, z, t);
    run.box(0, 78.9, 0, 4.4, 41.3, 31.4, white);
    for (const s of [-1, 1]) run.column(0, 78.9, s * 15.7, 4.4, 41.3, white);
  }
  // Cooling towers stand in their own wells at the east end.
  for (const [a, n, r, h] of [[102.5, 46, 12, 97], [180, 77, 11, 100.5], [180, 47, 11, 100.5]]) {
    const [x, z] = spot(f, a, n);
    p.column(x, h, z, 2 * r, 110.6 - h, 0xd5d5d0);
    p.column(x, 110.6, z, 2 * r - 2, 0.12, dark);
  }
  // The dark enclosure at the west end is open to the sky.
  const l = -169.2, r = -128, s = 28.7, n = north + 0.6;
  for (const [from, to] of [[[l, s], [r, s]], [[r, s], [r, n]], [[r, n], [l, n]], [[l, n], [l, s]]]) {
    const pen = wall(f, p, from, to), foot = 62;
    pen.box(pen.w / 2, foot + 3.6, -0.6, pen.w, 100 - foot - 3.6, 1.2, umber);
    pen.box(pen.w / 2, foot, -0.6, pen.w, 3.6, 1.4, pale);
    cladding(f, pen, 0.1, pen.w - 0.1, foot + 3.6, 99.9, 0.03);
  }
  const ribs = wall(f, p, [l, 61], [r, 61]);
  ribs.box(ribs.w / 2, 97, 0, ribs.w, 3, 1.4, umber);
  // Low mechanical screens beside the two wells.
  for (const m of [bar + 0.5, north - 0.5]) {
    const pen = wall(f, p, [122, m], [153, m]);
    pen.box(pen.w / 2, 62.4, 0, pen.w, 13.4, 0.8, umber);
  }
  const lift = spot(f, 107, -124);
  offset(p, lift[0], 0, lift[1], wallTurn(f)).box(0, 27.6, 0, 17, 21, 23, umber);
}
const wallTurn = (f) => {
  const [x, z] = spot(f, 0, 0), [X, Z] = spot(f, 1, 0);
  return Math.atan2(z - Z, X - x);
};

function laboratories(f, p) {
  const front = wall(f, p, [-168, bar], [left, bar]);
  // Three glazed floors below a deep blank band.
  for (const y of [24.2, 36.9, 49.6]) storey(f, front, y, repeat(front.w, [[0.4, 7, "b"], [7.4, 10.4, "d"], [10.8, 23.6, "b"]], 24));
  front.box(front.w / 2, 62, 0.3, front.w, 4.2, 0.9, pale);
  cladding(f, front, 39, front.w, 66.2, 79.4, 0.3);
  // Channel glass wraps the west end above the plaza.
  const glazed = (from, to, y, Y) => {
    const pen = wall(f, p, from, to), n = Math.round(pen.w / (f.fine ? 1.5 : 4));
    panel(pen, pen.w / 2, y, 0.14, pen.w, Y - y, channel);
    if (!far(f)) for (let i = 0; i <= n; i++) panel(pen, 0.1 + ((pen.w - 0.2) * i) / n, y, 0.19, 0.14, Y - y, 0x86a6a2);
    for (const h of [y, Y - 0.35]) pen.box(pen.w / 2, h, 0.15, pen.w, 0.35, 0.4, silver);
  };
  glazed([-204, bar], [-168, bar], 25.5, 53.6);
  glazed([-204, north], [-204, 52.6], 25.5, 53.6);
  glazed([-225.2, 40], [-204, 40], 24.5, 51.6);
  glazed([-225.2, 52.4], [-225.2, 40], 24.5, 51.6);
  // North side, between the projecting shafts.
  const back = wall(f, p, [198.7, north], [-204, north]);
  const stops = [...shafts].reverse().map((a) => 198.7 - a);
  let x = 0.6;
  for (const [i, c] of [...stops, back.w + 3.6].entries()) {
    const to = Math.min(back.w - 0.6, c - 4), a = 198.7 - (x + to) / 2;
    const top = a < -168 ? 52 : a < -109 ? 62 : a > 122 && a < 153 ? 62 : 78;
    if (to - x > 4) for (let y = 2.6; y + 12.7 <= top + 1; y += 12.7) storey(f, back, y, [[x, x + 3, "d"], [x + 3.4, to - 0.2, "g"]]);
    if (i < stops.length) {
      const pen = wall(f, p, [198.7 - c + 3.6, 99.1], [198.7 - c - 3.6, 99.1]);
      cladding(f, pen, 0.5, 6.7, 2, (i < 5 || i > 12 ? 58.5 : 75.6) - 1.5, 0.12, 3.1);
    }
    x = c + 4;
  }
  const east = wall(f, p, [198.7, bar], [198.7, north]);
  for (let y = 2.6; y < 86; y += 12.7) storey(f, east, y, repeat(east.w, plain, 30));
  // Long plaza wing and the east wing, with the courtyard between.
  const plaza = wall(f, p, [right, south], [198.6, south]);
  fins(f, plaza, 0.4, plaza.w - 0.4, 15.1, 27.6, 22);
  const lane = wall(f, p, [198.6, south], [198.6, bar]);
  storey(f, lane, 15.1, repeat(70.7, plain, 24));
  for (const y of [15.1, 27.8, 40.5]) storey(f, lane, y, repeat(lane.w - 71, plain, 26).map(([a, b, c]) => [a + 71, b + 71, c]));
  const court = wall(f, p, [139.9, 22.5], [139.9, -75.9]);
  for (const y of [2.4, 15.1, 27.8, 40.5]) storey(f, court, y, repeat(court.w, plain, 25));
  const rear = wall(f, p, [139.9, -75.9], [65.3, -75.9]);
  storey(f, rear, 15.1, repeat(rear.w, plain, 25));
  const upper = wall(f, p, [right, bar], [139.9, bar]);
  for (const y of [24.2, 36.9, 49.6]) storey(f, upper, y, repeat(upper.w, plain, 24));
  cladding(f, upper, 0.4, upper.w - 0.4, 65.6, 78, 0.12);
}

function plazaFront(f, p) {
  // Recessed ground floor, behind broad concrete piers.
  const line = wall(f, p, [left + 5, south + 13], [193, south + 13]);
  const level = (pen, x, z = 0) => Math.max(-5, Math.min(1.5, f.rise ? f.rise(...pen.at(x, z)) : -1));
  line.at = (x) => spot(f, left + 5 + x, south + 11);
  const floor = level(line, 40);
  panel(line, line.w / 2, floor, 0.12, line.w, 14.4 - floor, 0x343a3f);
  const n = Math.round(line.w / 5.6);
  if (!far(f)) for (let i = 0; i <= n; i++) panel(line, (line.w * i) / n, floor, 0.17, 0.28, 14.4 - floor, 0x8e8b84);
  panel(line, line.w / 2, 9.4, 0.18, line.w, 0.4, 0x8e8b84);
  for (let i = 0; i < 10; i++) {
    const [x, z] = spot(f, left + 1.6 + i * 23, south + 3.4), g = f.rise ? f.rise(x, z) : -2;
    offset(p, x, 0, z, wallTurn(f)).box(0, g - 0.6, 0, 2.2, 15.7 - g, 4.4, concrete);
  }
  // Entrance link beside the halls, with slim white posts.
  const link = wall(f, p, [-34.5, -117.9], [left, -117.9]);
  panel(link, link.w / 2, -1.5, 0.12, link.w, 13, 0x33383c);
  link.box(link.w / 2, 11.6, 0.6, link.w, 3.4, 2.4, concrete);
  for (let i = 1; i < 5; i++) link.box((link.w * i) / 5, -2, 0.4, 0.4, 13.6, 0.4, white);
}

function halls(f, p) {
  const profile = (from, to) => (t) => fanHeight(reach(between(from, to, t)));
  // Two long aggregate walls rise to the crest of the roof and fall again.
  for (const [from, to] of [[[-228.6, -35], [-156, -72]], [[-117.2, -99.7], [-53, -136.6]]]) {
    const pen = wall(f, p, from, to), h = profile(from, to), { w } = pen;
    const peak = [...Array(41).keys()].reduce((b, i) => (h(i / 40) > h(b) ? i / 40 : b), 0);
    const foot = -2.5;
    pen.form([[0, foot], [w, foot], [w, h(1) + 0.9], [w * peak, h(peak) + 0.9], [0, h(0) + 0.9]], 0.16, umber);
    for (const [a, b] of [[0, peak], [peak, 1]]) beam(pen, a * w, h(a) + 1.5, b * w, h(b) + 1.5, 0.7, 1.1, 0x5f5358);
    if (far(f)) continue;
    for (let i = 1; i < 15; i++) panel(pen, (w * i) / 15, foot, 0.2, 0.14, h(i / 15) + 0.8 - foot, seam);
    panel(pen, w / 2, 8.6, 0.21, w, 0.14, seam);
    // Sloping concrete cheeks flank a low band of skylights at the base.
    const mid = w * 0.55, half = 13, slab = 11.5;
    for (const s of [-1, 1]) {
      const a = mid + s * half, b = a + s * slab;
      for (const z of [0.25, 4.6]) pen.form([[a, foot], [b, foot], [b, 8.4], [a, 2.3]], z, z > 1 ? pale : concrete);
      pen.form([[a, 2.3, 0.2], [b, 8.4, 0.2], [b, 8.4, 4.6], [a, 2.3, 4.6]], 0, pale, "plan");
      pen.form([[b, foot, 0.2], [b, foot, 4.6], [b, 8.4, 4.6], [b, 8.4, 0.2]], 0, concrete, "side");
    }
    pen.form([[mid - half, -0.4, 4.2], [mid + half, -0.4, 4.2], [mid + half, 2.6, 1], [mid - half, 2.6, 1]], 0, sky);
    pen.box(mid, foot, 2.2, 2 * half, 2.2, 4.4, concrete);
    if (f.fine) for (let i = 0; i <= 9; i++) {
      const x = mid - half + (2 * half * i) / 9;
      pen.form([[x - 0.12, -0.4, 4.26], [x + 0.12, -0.4, 4.26], [x + 0.12, 2.6, 1.06], [x - 0.12, 2.6, 1.06]], 0, silver);
    }
  }
  // Short end walls and the curved back, seen from above the lobby roof.
  for (const [from, to] of [[outer[10], outer[9]], [outer[0], outer[1]]]) {
    const pen = from === outer[10] ? wall(f, p, to, from) : wall(f, p, from, to);
    cladding(f, pen, 0, pen.w, -2.5, 15.8, 0.16);
  }
  // Nine steel trusses carry the roof from outside.
  for (let i = 1; i < 10; i++) {
    const pen = wall(f, p, inner[i], outer[i]), w = pen.w, top = crest - 20;
    beam(pen, -1.5, 14.6, top, 34.4, 2, 1.3, steel);
    beam(pen, top, 34.4, w + 0.5, 17.4, 2, 1.3, steel);
    pen.box(w, 13, 0, 1.6, 4.4, 1.6, steel);
    if (far(f)) continue;
    pen.box(top, 20, 0, 0.5, 12.6, 0.5, steel);
    stroke(pen, top * 0.52, 23, top, 20.6, 0, 0.45, steel);
    stroke(pen, top, 20.6, top + (w - top) * 0.55, 23, 0, 0.45, steel);
  }
  // The concrete equipment room floats over the entrance between the halls.
  const corner = [[-155, -92], [-134.3, -104], [-118.4, -76.8], [-139, -64.8]], base = 11.4;
  corner.forEach((from, i) => {
    const pen = wall(f, p, from, corner[(i + 1) % 4]), { w } = pen;
    panel(pen, w / 2, base, 0, w, 30.2 - base, 0x9c958b);
    if (!far(f)) for (let k = 1; k < 5; k++) panel(pen, (w * k) / 5, base, 0.05, 0.14, 30.2 - base, 0x7d776e);
    if (i === 3) {
      panel(pen, w * 0.78, 16, 0.08, 6, 12.5, 0x6d655b);
      if (f.fine) for (let k = 0; k < 12; k++) panel(pen, w * 0.78, 16.4 + k, 0.13, 6, 0.4, 0x938878);
    }
  });
  const [cap, soffit] = [30.2, base];
  for (const y of [cap, soffit]) p.form(corner.map(([a, n]) => { const [x, z] = spot(f, a, n); return [x, y, z]; }), 0, y === cap ? 0x9c978d : 0x59524a, "plan");
  const porch = wall(f, p, [-150, -75], [-122, -91]);
  panel(porch, porch.w / 2, -2, 0.3, porch.w, 13.4, dark);
  for (let i = 1; i < 7; i++) panel(porch, (porch.w * i) / 7, -2, 0.36, 0.3, 11, 0x8d8a83);
}

export function drawScience(f, p) {
  if (f.row !== 8498) return false;
  // Everything hangs from one frame so that the terraces share their levels.
  if (!f.front) return true;
  tower(f, p);
  laboratories(f, p);
  plazaFront(f, p);
  halls(f, p);
  copings(f, p);
  rooftop(f, p);
  return true;
}
