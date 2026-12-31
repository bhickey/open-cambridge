// 2 Longfellow Park. The City footprint includes the portico and all
// three wings under one maximum height. See walk/longfellow-meetinghouse.md.
import earcut from "earcut";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import {
  at, centres, pair, offset, panel, grade, stair, lamp, light, doorway, arched,
  archTrim, rail, porticoColumn, granite, black, white, fan,
} from "./neighborhood-harvard-joinery.mjs";

const brick = 0x863f34,
  slate = 0x555354,
  trim = 0xf2ecdd,
  shade = 0xbdb9ac,
  copper = 0x608173,
  eave = 21.22,
  ridge = 33.07,
  annex = 12.05;

export const longfellowMeetinghouse = {
  id: "305-6",
  name: "Longfellow Park meetinghouse",
  tone: brick,
  kind: "brick",
  use: "civic",
  bearing: 287.34,
  frontWidth: 24.83,
  blank: true,
  roof: 0x434244,
  floors: 1,
  sourcePeak: null,
  sourceDate: null,
  sourceHeight: 94.2,
  sourceParcels: "[[9947,100]]",
  ring: "[[[-38205,-6582,-38142,-6601,-37658,-6751,-37598,-6770,-37553,-6784,-37550,-6776,-37540,-6779,-37317,-6849,-37324,-6872,-37448,-7271,-37453,-7287,-37466,-7283,-37481,-7330,-37515,-7438,-37525,-7470,-37588,-7450,-37777,-7392,-37814,-7380,-38093,-7294,-38126,-7310,-38238,-7276,-38255,-7243,-38398,-7199,-38411,-7241,-38422,-7278,-38434,-7314,-38446,-7353,-38476,-7344,-38571,-7650,-38575,-7663,-38752,-7608,-38781,-7625,-38821,-7612,-38834,-7582,-38886,-7566,-38882,-7553,-39134,-7475,-39117,-7422,-39126,-7380,-39115,-7342,-39090,-7323,-39073,-7269,-39069,-7253,-38991,-7277,-38952,-7153,-38949,-7143,-38957,-7140,-38946,-7107,-39015,-7086,-38941,-6849,-38874,-6870,-38861,-6833,-38798,-6852,-38729,-6630,-38709,-6566,-38685,-6500,-38663,-6439]]]",
  fittedFallback: meetinghouseWings,
  keepSummerRoof: true,
  height: eave,
  peak: 94.2,
};

// The 2010 Memorial Drive study has no steeple, but its two eave
// heights and the step between the hall and the little south gable
// survive in the later plan. Split the current outline at that step.
// Retain every exterior vertex, including the angled bay by the fence.
function meetinghouseWings(b) {
  const study = longfellowMeetinghouse;
  if (b[4] !== 8273 || b[0] !== study.id || b[2] !== "BLDG" || b[6] || b[1] !== study.sourceHeight ||
      JSON.stringify(b[3]) !== study.ring || JSON.stringify(b[5]) !== study.sourceParcels) return;
  const r = b[3][0][0];
  const a = 49 * 2, b0 = 48 * 2;
  const axis = { vertices: [r[a] / 10, r[a + 1] / 10, 0, r[b0] / 10, r[b0 + 1] / 10, 0], floor: 0 };
  const dx = r[b0] - r[a], dy = r[b0 + 1] - r[a + 1], scale = 10 * Math.hypot(dx, dy);
  const points = [], patches = [];
  for (let j = 0; j < r.length; j += 2) {
    const x = r[j] - r[a], y = r[j + 1] - r[a + 1];
    points.push([(x * dx + y * dy) / scale, (y * dx - x * dy) / scale]);
  }
  const step = [[55.08, points[35][1]], [55.08, 13.66], [points[45][0], 13.66]];
  function plate(path, h) {
    const triangles = earcut(path.flat());
    for (let j = 0; j < triangles.length; j += 3)
      patches.push([triangles.slice(j, j + 3).map(i => path[i]), () => h]);
  }
  plate([...points.slice(0, 36), ...step, ...points.slice(45)], eave);
  plate([...points.slice(35, 46), ...step.reverse()], annex);
  return courtShell(axis, 0, 0, 1, patches);
}

// In the portico frame x runs toward the south end of the lot.
// z runs back toward Longfellow Park. The hall ridge meets the longer
// ridge at right angles. Keep the flat strip beside it for the plant.
function pitchedRoofs(f, p) {
  const low = eave + 0.17, top = ridge;
  const slope = (path, c) => p.form(path, 0, c, "plan");
  const north = -48.37, south = 67.32, spine = -36.53;
  const join = [-25.53, top, spine];
  const neck = 55.08, southSpine = -42.19;
  slope([[north, low, -12.87], [neck, low, -12.87], [neck, top, spine], [north, top, spine]], slate);
  // The south end has its own shorter, lower ridge.
  slope([[neck, low, -26.42], [south, low, -26.42], [south, 29.86, southSpine], [neck, 29.86, southSpine]], slate);
  slope([[neck, 29.86, southSpine], [south, 29.86, southSpine], [south, low, -60.45], [neck, low, -60.45]], 0x48494d);
  p.form([[neck, eave, -13.55], [neck, top, spine], [neck, eave, -60.45]], 0, brick, "side");
  slope([join, [-2.69, low, -60.45], [neck, low, -60.45], [neck, top, spine]], 0x48494d);
  slope([[north, top, spine], join, [north, low, -60.45]], 0x4e5052);
  const far = -155.61;
  for (const [edge, tone] of [[north, 0x4d5052], [-2.69, 0x626263]]) {
    slope([join, [edge, low, -60.45], [edge, low, far], [join[0], top, far]], tone);
    p.box(edge, eave - 0.36, -107.93, 0.75, 0.54, 95.51, white);
  }
  p.box((neck + north) / 2, top - 0.12, spine, neck - north, 0.37, 0.95, 0x494949);
  p.box((neck + south) / 2, 29.77, southSpine, south - neck, 0.33, 0.85, 0x494949);
  p.box(join[0], top - 0.09, -96.12, 0.93, 0.35, 119.24, 0x454547);
  p.box(9.45, eave - 0.35, -60.4, 115.6, 0.52, 0.52, white);
  p.box((north + neck) / 2, eave - 0.35, -12.94, neck - north, 0.52, 0.52, white);
  p.box((neck + south) / 2, eave - 0.35, -26.42, south - neck, 0.52, 0.52, white);

  // The three terminal gables on the main roofs. A narrow painted
  // bargeboard follows each rake even where the cornice turns back.
  for (const [x, z, turn, span] of [
    [-47.63, spine, -Math.PI / 2, 47.39],
    [join[0], -155.04, Math.PI, 45.67],
  ]) gable(f, offset(p, x, 0, z, turn), span, top, brick);

  gable(f, offset(p, 66.79, 0, southSpine, Math.PI / 2), 33.87, 29.86, brick);
  // Two smaller gables toward the park. Carry them through to their
  // intersection with the main pitch to avoid an open valley.
  for (const [x, w, h, z, c, bottom] of [
    [12.42, 26.77, 27.52, 0.75, white, eave],
    [54.12, 24.21, 18.54, 0.41, brick, annex],
  ]) {
    const q = offset(p, x, 0, z);
    gable(f, q, w, h, c, bottom);
    for (const d of pair) {
      const a = d * w / 2;
      q.form([[a, bottom + 0.1, 0.32], [0, h, 0.32], [0, h, -28], [a, bottom + 0.1, -28]], 0, slate, "plan");
      const reach = c === brick && d > 0 ? 27.19 : 14.66;
      q.box(a, bottom - 0.42, -reach / 2 + 0.28, 0.67, 0.59, reach, white);
    }
  }
  // Narrow slate connection over the secondary doors.
  slope([[28.27, annex + 0.15, -7.57], [42.53, annex + 0.15, -7.57],
    [42.53, 13.41, -13.71], [28.27, 13.41, -13.71]], 0x505153);
  for (const x of [28.31, 42.33])
    p.form([[x, annex, -7.57], [x, annex, -13.71], [x, 13.41, -13.71]], 0, brick, "side");
  // Rear masonry stack, on the hall ridge in the earlier model.
  p.box(-25.53, 30.64, -152.65, 4.29, 9.62, 3.62, brick);
  p.box(-25.53, 40.16, -152.65, 4.58, 0.36, 3.92, 0x7c6d60);
  if (f.dist > 485) return;
  for (const z of [-73, -78, -83, -88]) {
    p.box(2.85, eave, z, 5.53, 1.8, 4.13, 0x888887);
    p.column(2.85, eave + 1.79, z, 2.97, 0.17, 0x484741);
  }
  p.box(12.93, eave, -142, 3.42, 1.54, 8.53, 0x747473);
}

function gable(f, p, w, h, c, start = eave) {
  p.form([[-w / 2, start - 0.1], [w / 2, start - 0.1], [0, h]], 0, c);
  if (f.fine && c === brick) {
    for (let y = start + 0.16; y < h - 0.45; y += 0.26) {
      const span = w * (h - y) / (h - start);
      panel(p, 0, y, 0.022, span, 0.031, 0xad8270);
    }
  }
  for (const d of pair) {
    rail(p, d * w / 2, start, 0, h, 0.17, 0.53, 0.59, trim);
    rail(p, d * w / 2, start + 0.21, 0, h + 0.21, 0.19, 0.2, 0.69, 0x38383c);
    if (!f.fine) continue;
    rail(p, d * (w / 2 - 0.42), start - 0.27, 0, h - 0.49, 0.11, 0.27, 0.29, shade);
    p.box(d * (w / 2 - 1.92), start - 0.81, 0.29, 3.63, 0.67, 0.76, white);
  }
}

function belfry(f, p, y, w, h, round) {
  p.box(0, y, 0, w, h, w, white);
  for (const [lift, step, rise, c] of [
    [-0.28, 0.79, 0.4, shade], [0, 0.98, 0.47, trim], [0.47, 0.54, 0.31, white],
    [h - 1.21, 0.39, 0.24, shade], [h - 0.95, 0.85, 0.47, trim], [h - 0.52, 1.42, 0.52, white],
  ]) p.box(0, y + lift, 0, w + step, rise, w + step, c);
  for (let i = 0; i < 4; i++) {
    const q = offset(offset(p, 0, y, 0, i * Math.PI / 2), 0, 0, w / 2);
    for (const d of pair) q.box(d * (w / 2 - 0.57), 0.7, 0.07, 1.07, h - 1.82, 0.24, trim);
    const r = round ? 1.47 : 2.33;
    const top = h - (round ? 3.68 : 2.39), bottom = 1.51;
    if (round) {
      arched(q, 0, top, 0.1, r, r, bottom, 0x393637);
      archTrim(q, 0, top, 0.17, r, r, 0.23, trim);
    } else panel(q, 0, bottom, 0.1, r * 2, top - bottom, 0x393637);
    for (const d of pair) q.box(d * (r + 0.14), bottom, 0.16, 0.28, top - bottom, 0.29, trim);
    q.box(0, bottom - 0.24, 0.17, r * 2 + 0.77, 0.3, 0.46, trim);
    const count = f.fine ? 15 : 8;
    for (let j = 0; j < count; j++) {
      const spacing = (top - bottom) / count;
      panel(q, 0, bottom + (j + 0.12) * spacing, 0.25, 2 * r, 0.61 * spacing, white);
    }
    if (round) for (const k of [0.25, 0.71, 1.13])
      panel(q, 0, top + k - 0.18, 0.23, 2 * Math.sqrt(r * r - k * k), 0.27, white);
  }
}

function steeple(f, p) {
  const q = offset(p, 12.41, 0, -11.04);
  q.box(0, eave, 0, 14.04, 10.22, 13.79, brick);
  if (f.fine) for (let i = 0; i < 4; i++) {
    const wall = offset(q, 0, 0, 0, i * Math.PI / 2);
    for (let j = 0; j < 27; j++)
      panel(wall, 0, 24.14 + j * 0.26, i % 2 ? 7.04 : 6.92, i % 2 ? 13.76 : 14, 0.029, 0xb68674);
  }
  q.box(0, 31.25, 0, 14.43, 0.54, 14.08, 0x593c34);
  q.box(0, 31.71, 0, 14.87, 0.49, 14.55, trim);
  belfry(f, q, 32.16, 11.81, 10.31, false);
  belfry(f, q, 42.47, 8.89, 12.84, true);
  q.box(0, 55.31, 0, 7.99, 0.94, 7.99, white);
  // Narrow dark metal spire. Maintain a single point at the recorded
  // maximum. The supplied view shows no legible ornament there.
  const point = (i, r, y) => {
    const a = (i + 0.5) * Math.PI / 4;
    return [Math.sin(a) * r, y, Math.cos(a) * r];
  };
  for (let i = 0; i < 8; i++) {
    const a = point(i, 4.72, 56.16), b = point(i + 1, 4.72, 56.16);
    const plane = Math.abs(a[0] - b[0]) > Math.abs(a[2] - b[2]) ? "wall" : "side";
    q.form([a, b, [0, 94.2, 0]], 0, i % 2 ? 0x493735 : 0x53403c, plane);
    q.form([a, b, point(i + 1, 5.1, 55.71), point(i, 5.1, 55.71)], 0, 0x463835, "plan");
    if (f.fine) {
      const seam = [a[0] * 1.015, 56.17, a[2] * 1.015];
      q.form([seam, [seam[0] + 0.083, seam[1], seam[2]], [0, 94.2, 0]], 0, 0x392d2b);
    }
  }
}

function portico(f, p) {
  const x = f.w / 2, recess = 7.12;
  f.recess = recess;
  const y = Math.max(1.75, grade(f, x, 6) + 2.81);
  const q = offset(p, x, 0, -recess);
  q.box(0, -2.6, 3.45, f.w + 0.26, y + 2.6, 7.63, granite);
  q.box(0, y - 0.31, 3.56, f.w + 0.5, 0.31, 7.69, 0xc4bba9);
  for (const [low, depth, height, tone] of [
    [18.95, 7.69, 0.47, trim], [19.41, 7.81, 1.27, white],
    [20.63, 8.04, 0.26, shade], [20.88, 8.39, 0.49, trim],
  ]) q.box(0, low, 3.49, f.w + depth - 6.9, height, depth, tone);
  for (const a of centres(4, 0, 7.57)) {
    porticoColumn(q, f, a, y, 6.42, 1.43, 18.96 - y, trim);
    if (f.fine && !f.mobile) {
      const shaft = offset(q, a, y, 6.42);
      for (let j = 0; j < 16; j++)
        panel(offset(shaft, 0, 0, 0, j * Math.PI / 8), 0, 0.61, 0.721, 0.037, 17.48 - y, 0xcec8b8);
    }
    q.box(a, y, 0.16, 1.44, 18.96 - y, 0.52, white);
  }
  stair(f, p, x, y, 25.03, 6.44, true);
  doorway(q, f, 0, y, 6.61, 7.87, white, trim, 2);
  q.box(0, y + 7.81, 0.46, 7.65, 0.49, 0.83, white);
  light(f, q, 0, y + 8.63, 5.81, 3.05, trim, 5, 2, 2);
  for (const d of pair) {
    light(f, q, d * 7.53, y + 1.57, 2.67, 5.82, white, 2, 5, 1);
    lamp(f, q, d * 4.25, y + 5.97);
  }
  p.apron?.([[x - 3.53, 5.6], [x + 3.53, 5.6], [x + 3.53, 24.71], [x - 3.53, 24.71]], 0xb77765, 0, "brick");
}

function copperBay(f, p) {
  const x = f.w / 2;
  light(f, p, x, 3.51, 2.87, 6.76, trim, 2, 5, 1);
  p.box(x, 10.47, 0.21, f.w + 0.24, 0.63, 0.72, white);
  const apex = [x, 13.49, -1.26];
  const perimeter = [[-2.61, -2.23], [-0.26, 0.58], [f.w + 0.26, 0.58], [f.w + 3.75, -2.23]];
  for (let i = 1; i < perimeter.length; i++) {
    const [a, z] = perimeter[i - 1], [b, v] = perimeter[i];
    p.form([[a, 11.1, z], [b, 11.1, v], apex], 0, copper, "plan");
    // Keep the seams in the sloping cap. A flat rail projects into air.
    if (f.fine) for (const k of [0.04, 0.48]) {
      const at = t => [a + t * (b - a), 11.14, z + t * (v - z)];
      p.form([at(k), at(k + 0.019), [x, 13.54, -1.26]], 0, 0x344b40, "plan");
    }
  }
}

// The pale privacy screen follows the end of the meetinghouse lot.
// Leave the public sidewalk and the landscaped park clear.
function forecourt(f, p) {
  const x = 68.98, z = 13.37, h = grade(f, x, z);
  p.box(x, h - 0.12, z, 8.28, 5.89, 0.31, 0xb0a38d);
  for (const d of pair) {
    const a = x + d * 4.08;
    p.box(a, h - 0.32, z, 0.73, 6.89, 0.72, white);
    p.box(a, h + 6.48, z, 0.92, 0.23, 0.93, trim);
    p.box(a, h + 6.71, z, 1.12, 0.18, 1.13, white);
  }
  for (const y of [0.09, 5.51]) p.box(x, h + y, z, 8.09, 0.54, 0.53, white);
  if (f.fine) for (const a of centres(17, x, 0.42))
    panel(p, a, h + 0.55, z + 0.17, 0.033, 5.02, 0x746c60);

  const q = offset(p, 42.37, grade(f, 42.37, 16.6), 16.6);
  q.column(0, -0.51, 0, 0.67, 2.67, black);
  q.column(0, 2.14, 0, 0.34, 6.53, black);
  for (const y of [1.91, 2.14, 8.14, 8.35]) q.column(0, y, 0, 0.52, 0.14, black);
  q.box(0, 8.54, 0, 0.67, 0.21, 0.67, black);
  q.box(0, 8.73, 0, 0.86, 1.18, 0.86, 0xd3cdb3);
  q.box(0, 9.88, 0, 1.37, 0.19, 1.37, black);
  for (const d of pair) for (const a of pair)
    q.box(d * 0.44, 8.66, a * 0.44, 0.095, 1.25, 0.095, black);
  for (let i = 0; i < 4; i++)
    offset(q, 0, 0, 0, i * Math.PI / 2).form([[-0.67, 10, 0.67], [0.67, 10, 0.67], [0, 10.82, 0]], 0, 0x343237, "plan");
  q.column(0, 10.69, 0, 0.21, 0.36, black);
}

export function drawLongfellowMeetinghouse(f, p) {
  if (f.base > 0) return true;
  if (f.front) {
    pitchedRoofs(f, p);
    steeple(f, p);
    portico(f, p);
    if (f.dist < 255) forecourt(f, p);
    return true;
  }
  // Open just the two measured returns of the seven-foot portico.
  // Walk keeps the original collision and picking footprint.
  if ((at(f, 17.4, 0.35) && Math.abs(f.w - 7.02) < 0.04) ||
      (at(f, 196.93, 0.35) && Math.abs(f.w - 7.21) < 0.04)) {
    f.omit = true;
    return true;
  }
  const x = f.w / 2;
  const bay = at(f, 286, 1) && Math.abs(f.w - 3.96) < 0.05;
  if (f.w > 3) {
    p.box(x, -1.98, 0.078, f.w, 2.97, 0.28, 0x978e83);
    if (f.h > 13 || f.w > 9) p.box(x, f.h - 0.69, 0.19, f.w, 0.68, 0.72, white);
  }
  if (bay) copperBay(f, p);
  else if (at(f, 287) && f.w > 12 && f.w < 14) {
    doorway(p, f, x, 1.68, 5.31, 7.9, white, trim, 2);
    fan(p, f, x, 9.69, 2.82, 1.31, white);
    stair(f, p, x, 1.68, 7.21, 5.56);
  } else if (f.w > 9 && f.dist < 425) {
    const count = Math.max(1, Math.round(f.w / 10.81));
    for (const a of centres(count, x, f.w / count))
      light(f, p, a, 3.48, 3.41, Math.min(7.56, f.h - 4.87), white, 2, 5, 1);
  }
  return true;
}
