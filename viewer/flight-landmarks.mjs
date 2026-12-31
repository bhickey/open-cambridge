// Public landmarks, in Walk feet (east, north, up). The tour coordinates
// are places to stand, so use the building rows and actual deck axes instead.
import { Vector3 } from "three";
import { districtStops } from "./district-stops.mjs";
import { riverCrossings } from "./walk-surface.mjs";
import * as bu from "./bu-bridge.mjs";
import * as harvard from "./harvard-deck.mjs";
import { nearbyTrees } from "./walk-canopy.mjs";

const names = new Map([
  [5030, "City Hall"], [7428, "Widener Library"], [17052, "Stata Center"],
  [17173, "MIT Great Dome"], [11891, "Porter Station"], [3922, "Stratton Student Center"],
  [8952, "Harvard-Epworth Church"], [7622, "Cambridge Public Library"],
  [7047, "Nicholas Athletic Center"], [6283, "BB&N Upper School"], [6592, "Shady Hill School"],
  [6831, "SSJE Monastery"], [7796, "Cambridge Rindge and Latin School"],
  [17906, "MIT College of Computing"], [5034, "King and Putnam Avenue Schools"],
]);
// Some tour stops name a street, an activity or several views of one campus.
const skip = new Set([7651, 10091, 6231, 6445, 6269, 6629, 6453, 4853, 7477, 7536]);
for (const { name, row } of districtStops) if (!skip.has(row) && !names.has(row)) names.set(row, name.split(" · ")[0]);

// Upper vertices in the City's E-3 and F-3 meshes, and the court axis
// in dome-hack.mjs. These towers stand off the footprint centre.
const towers = new Map([
  [7791, [-1097, -1165.5, 105]], [7706, [-1928.1, -1242.9, 88]],
  [5030, [1714.8, -3966.9, 100]], [17173, [5420, -6613, 115]],
]);

export function flightLandmarks(byRow) {
  const points = [];
  for (const [row, name] of names) {
    const building = byRow.get(row);
    if (!building?.box) continue;
    const [a, b, c, d] = building.box, x = (a + c) / 2, y = (b + d) / 2;
    const size = Math.min(240, Math.max(c - a, d - b));
    const tower = towers.get(row);
    points.push({ name, building, x, y, size, fraction: tower ? .23 : .56 });
    if (tower) {
      const base = { name, building, x: tower[0], y: tower[1], size: 55 };
      points.push({ ...base, height: tower[2] });
      if (building[6]?.[4] > tower[2] + 40) points.push({ ...base, height: building[6][4] * .88 });
    }
  }
  function bridge(name, span, from, to) {
    // A close pilot can be looking at any of the spans, not just the midpoint.
    const n = Math.max(3, Math.ceil((to - from) / 105));
    for (let i = 0; i < n; i++) {
      const station = from + (to - from) * (i + .5) / n;
      const [x, y] = span.place(station, 0);
      const deck = { span, station, half: (to - from) / (2 * n) };
      points.push({ name, x, y, level: span.deckLevel(station) + 2, size: 135, deck });
    }
  }
  for (const [span] of riverCrossings) bridge(span.name.replace("Anderson Memorial", "Anderson"), span, span.from, span.to);
  bridge("BU Bridge", bu, bu.START, bu.END);
  bridge("Harvard Bridge", harvard, 0, harvard.BOSTON);
  return points;
}

// Just above the pavement the entire frame can fit between two deck
// samples or inside one roof. Intersect the central camera ray with
// the local level, keeping the result on the named span or footprint.
function overhead(point, eye, ray, world, z) {
  if (ray.y >= -.24) return;
  const t = (z - eye.z) / ray.y;
  if (t < 0 || t > 360) return;
  const x = eye.x + ray.x * t, y = eye.y - ray.z * t;
  if (point.deck) {
    const { span, station, half } = point.deck, [s, off] = span.station(x, y);
    if (Math.abs(s - station) > half + .01) return;
    const [right, left] = span.edges?.(s) ?? [-31, 31];
    if (off >= right && off <= left) return [x, y, span.deckLevel(s) + 2];
  } else if (point.building && !point.height && world.buildingAt(x, y) === point.building) {
    return [x, y, z];
  }
}

// Test a line of sight against the existing height map close by and
// the same grid of footprints and roof heights used for the distant city.
// The centre of the named building is inside its own walls.
function blocked(eye, end, world) {
  const dx = end.x - eye.x, dy = end.y - eye.y, dz = end.z - eye.z;
  const length = Math.hypot(dx, dy, dz);
  for (let d = 3; d < length - 2; d += d < 260 ? 5 : 12) {
    const f = d / length;
    const x = eye.x + dx * f, y = eye.y + dy * f, z = eye.z + dz * f;
    const base = world.ground(x, y);
    if (base > z + 1) return true;
    const other = world.buildingAt(x, y);
    if (other && other === end.building) continue;
    const roof = d < 420 ? world.top(x, y) : -Infinity;
    if (Number.isFinite(roof) ? roof > z : other && base + world.height(other) > z) return true;
  }
  if (!world.trees) return false;
  // Only the denser interior of a nearby crown hides a view.
  let hidden = false;
  nearbyTrees(world.trees, eye.x, eye.y, Math.min(length, 160) + 30, tree => {
    if (hidden) return;
    const x = tree[0] / 10, y = tree[1] / 10;
    const along = Math.min(1, 160 / length, Math.max(0, ((x - eye.x) * dx + (y - eye.y) * dy) / (dx * dx + dy * dy || 1)));
    const side = Math.hypot(eye.x + along * dx - x, eye.y + along * dy - y);
    if (side > 30) return;
    const { radius, center, tall } = world.crown(tree);
    const rise = world.ground(x, y) + center - eye.z;
    // Include the vertical component, even when looking straight down.
    const ratio = (radius / tall) ** 2;
    const at = ((x - eye.x) * dx + (y - eye.y) * dy + rise * dz * ratio) / (dx * dx + dy * dy + dz * dz * ratio);
    const t = Math.min(1, 160 / length, Math.max(0, at));
    if (Math.hypot(eye.x + dx * t - x, eye.y + dy * t - y, (rise - dz * t) * radius / tall) < .68 * radius) hidden = true;
  });
  return hidden;
}

// Project through the *rendered* camera after orbit, pitch, zoom, chase
// clearance and any view offset. Never infer the view from craft heading.
export function landmarkInView(camera, points, world, current = "") {
  const v = new Vector3(), candidates = [];
  const eye = { x: camera.position.x, y: -camera.position.z, z: camera.position.y };
  const reach = Math.min(world.range, 1.35 / (world.fog || .00001));
  camera.updateMatrixWorld();
  const ray = new Vector3().unproject(camera).sub(camera.position).normalize();
  for (const point of points) {
    const { name, building, size } = point;
    let { x, y } = point;
    const distance = Math.hypot(x - eye.x, y - eye.y);
    if (distance > reach) continue;
    let z = point.level ?? world.ground(x, y) + (point.height ?? point.fraction * world.height(building));
    const near = distance < 360 + size && overhead(point, eye, ray, world, z);
    if (near) [x, y, z] = near;
    v.set(x, z, -y).applyMatrix4(camera.matrixWorldInverse);
    const depth = -v.z;
    if (depth <= Math.max(3, camera.near) || depth >= camera.far || depth > reach) continue;
    const span = size * camera.projectionMatrix.elements[5] / depth;
    if (span < .035) continue;
    v.applyMatrix4(camera.projectionMatrix);
    if (v.z < -1 || v.z > 1 || Math.abs(v.x) > .55 || Math.abs(v.y) > .54) continue;
    const centre = Math.hypot(v.x * Math.max(.85, camera.aspect), v.y);
    if (centre > .52) continue;
    // A small preference for the current visible subject prevents an
    // alternating caption when two landmarks straddle the centre.
    const score = centre + .09 / (1 + span * 5) + depth / 26000 - (name === current ? .065 : 0);
    candidates.push({ name, building, x, y, z, score });
  }
  candidates.sort((a, b) => a.score - b.score);
  for (const item of candidates.slice(0, 9)) if (!blocked(eye, item, world)) return item.name;
  return "";
}
