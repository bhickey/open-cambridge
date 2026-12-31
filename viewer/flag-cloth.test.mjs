import assert from "node:assert/strict";
import test from "node:test";
import * as T from "three";
import { addFlag } from "./flag-cloth.mjs";
import { flagMotion } from "./flag-motion.mjs";
import { addRiver, moorings } from "./memorial-river.mjs";
import { sample } from "./memorial-course.mjs";

const frame = { X: 0, Y: 0, u: 1, v: 0, row: 6729 };
const view = { intersectsSphere: () => true };
const camera = { position: new T.Vector3(0, 10, 20) };
const point = (mesh, i) => new T.Vector3().fromBufferAttribute(mesh.geometry.attributes.position, i);
const wind = { wind: 5.1, from: 270, gust: 1.59 };

test("all hoist points stay pinned after seating and every horizontal strip keeps its length", () => {
  const group = new T.Group(), mesh = addFlag(group, frame, [0, 12, 0], 4, 6);
  const { position, uv, normal } = mesh.geometry.attributes;
  const art = uv.array.slice();
  assert.equal(mesh.userData.rows.length, mesh.geometry.index.count / 3);
  assert.ok(mesh.userData.rows.every(row => row === frame.row));
  for (let i = 0; i < position.count; i++) position.setY(i, position.getY(i) + 27);
  const first = position.array.slice();
  for (const t of [0, .17, .39, 4.8, 1000]) {
    group.userData.flags[0](view, camera, t, wind);
    assert.deepEqual(uv.array, art);
    assert.ok(normal.array.every(Number.isFinite));
    for (let r = 0; r <= 10; r++) {
      const start = 21 * r;
      assert.deepEqual(position.array.slice(3 * start, 3 * start + 3), first.slice(3 * start, 3 * start + 3));
      for (let i = start + 1; i <= start + 20; i++)
        assert.ok(Math.abs(point(mesh, i - 1).distanceTo(point(mesh, i)) - .3) < .00001);
    }
    assert.ok(point(mesh, 20).x > 4.7);
  }
});

test("the wind comes from the weather bearing, lifts the cloth and carries a wave toward the fly", () => {
  const group = new T.Group(), mesh = addFlag(group, { ...frame, mobile: true }, [0, 12, 0], 4, 6);
  const pose = (time, speed, from) => {
    group.userData.flags[0](view, camera, time, { wind: speed, from });
    return point(mesh, 12);
  };
  const first = pose(0, 6, 90);
  assert.ok(first.x < -4.8);
  assert.ok(pose(.38, 6, 90).distanceTo(first) > .15);
  assert.ok(pose(.5, 6, 0).z > 4.5);
  assert.ok(pose(.5, 6, 180).z < -4.5);
  const slack = pose(.5, 0, 90);
  assert.ok(slack.y < first.y - 2);
  assert.equal(group.userData.flags[0](view, camera, 5, { wind: 0, from: 90 }), false);
});

test("the painted design stays on one double-sided sheet, including all fifty stars", () => {
  const group = new T.Group(), mesh = addFlag(group, frame, [0, 12, 0], 4, 6);
  assert.equal(mesh.material.side, T.DoubleSide);
  const { data, width, height } = mesh.material.map.image;
  function color(u, v) {
    const i = 4 * ((height - 1 - Math.floor(v * height)) * width + Math.floor(u * width));
    return (data[i] << 16) + (data[i + 1] << 8) + data[i + 2];
  }
  for (let i = 0; i < 13; i++) assert.equal(color(.7, (i + .5) / 13), i % 2 ? 0xf2eee4 : 0xaa303d);
  for (let row = 1; row <= 9; row++) {
    let stars = 0;
    for (let x = 1; x <= 11; x++) if (color(x / 30, row * .7 / 13) === 0xf2eee4) stars++;
    assert.equal(stars, row % 2 ? 6 : 5);
  }
  assert.equal(color(.1, .01), 0x27395f);
});

test("a hanging pennant follows the whole diagonal boom and narrows to a free tip", () => {
  const group = new T.Group();
  const mesh = addFlag(group, frame, [0, 15, 2], [0, 18, 7], [0, -6, 2], "pennant", .02);
  const before = point(mesh, 20);
  for (const time of [.22, .66, 2]) {
    group.userData.flags[0](view, camera, time, wind);
    assert.deepEqual(point(mesh, 0).toArray(), [0, 15, 2]);
    assert.deepEqual(point(mesh, 210).toArray(), [0, 18, 7]);
    assert.ok(point(mesh, 20).distanceTo(point(mesh, 230)) < .6);
  }
  assert.ok(point(mesh, 20).distanceTo(before) > .2);
});

test("only nearby sheets inside the frustum request frames and the breeze turns through north", () => {
  const group = new T.Group(), move = flagMotion(), eye = new T.PerspectiveCamera(60, 1, .1, 1000);
  addFlag(group, frame, [0, 12, 0], 4, 6);
  eye.position.set(0, 10, 20);
  const tick = () => { eye.updateMatrixWorld(); return move(.04, eye, wind, false, group); };
  assert.equal(tick(), true);
  eye.lookAt(0, 10, 50);
  assert.equal(tick(), false);
  eye.position.z = 680;
  eye.lookAt(0, 10, 0);
  assert.equal(tick(), false);
  group.visible = false;
  eye.position.z = 20;
  assert.equal(tick(), false);
  let direction;
  const change = flagMotion();
  group.visible = true;
  group.userData.flags.push((_, __, t, weather) => { direction = weather.from; });
  for (const from of [350, 10]) change(.04, eye, { ...wind, from }, false, group);
  assert.ok(direction > 350 && direction < 360);
});

test("moored pennants move within the existing hull batches and leave the rest of the boat untouched", () => {
  const group = new T.Group(), boats = addRiver(group, false);
  const [station, delta] = moorings[0], p = sample(station, -delta);
  const eye = { position: new T.Vector3(p.x, 15, -p.y) };
  const positions = boats[0].geometry.attributes.position;
  const before = positions.array.slice();
  for (const wave of group.userData.flags) wave(view, eye, 1.1, wind);
  assert.equal(group.children.length, boats.length);
  assert.ok(positions.updateRanges.length > 0);
  for (let i = 0; i < before.length; i++) if (before[i] !== positions.array[i])
    assert.ok(positions.updateRanges.some(({ start, count }) => i >= start && i < start + count));
});

test("Walk gives each real district hoist one seated, pickable sheet", async (t) => {
  const { readFileSync } = await import("node:fs");
  const { readCity } = await import("./context.js");
  const { districtLayer, districtStudy, districtSeats } = await import("./districts.mjs");
  const { ensureTiles, modelFor } = await import("./houses.js");
  const { buildingSite, createTerrain, seatBuildings } = await import("./terrain.js");
  const { drawnOnFootprint } = await import("./shared-peak.mjs");
  const { dimensions, wallPlanes, fallback } = await import("./building-geometry.mjs");
  const root = new URL("../", import.meta.url), previous = globalThis.fetch;
  t.after(() => { globalThis.fetch = previous; });
  globalThis.fetch = async (p) => new Response(readFileSync(new URL(String(p).split("?")[0], root)));
  const { B, streets, water } = await readCity();
  const terrain = createTerrain(JSON.parse(readFileSync(new URL("data/terrain.json", root))), water);
  terrain.enabled = true;
  const counts = new Map([
    [6729, 1], [7688, 2], [11030, 2], [3751, 1], [5885, 1], [6069, 2],
    [6592, 1], [5969, 4], [9568, 1], [8758, 3], [6541, 1], [6415, 1],
  ]);
  const byRow = new Map(B.map(b => [b[4], b]));
  const rows = [...counts.keys()].map(row => byRow.get(row));
  await Promise.all(rows.filter(b => b[6]).map(b => ensureTiles(b.box[0], b.box[1])));
  const sites = new Map(rows.map(b => [b[4], districtStudy(b, true)]));
  const site = b => buildingSite(b, terrain, streets);
  const seats = districtSeats(sites, null, byRow, site);
  for (const b of rows) {
    const row = b[4], study = sites.get(row), base = (seats?.get(b) ?? site(b)).base;
    const model = (drawnOnFootprint(b, study) ? undefined : modelFor(row)) ?? fallback(b, study.height);
    const size = dimensions(model), display = study.displayShape?.(model, size) ?? model;
    const roof = [], { faces } = wallPlanes(display, size, b[7]?.[2], b[8]?.[2], null, t => roof.push(t));
    const [l, s, r, n] = b.box, group = new T.Group();
    const layer = districtLayer({
      sites, group, field: {}, x: (l + r) / 2, y: (s + n) / 2, near: [b], streets, terrain, overlap: 250,
      riseAt: (_, x, y) => terrain.elevationAt(x, y) - base,
    });
    layer.draw(b, faces, roof, new Set(roof));
    const flags = group.children.filter(m => m.name === "District flag cloth");
    assert.equal(flags.length, counts.get(row), study.name);
    const initial = flags.map(m => point(m, 0));
    const finish = { mat: new T.MeshBasicMaterial(), w: 1, h: 1 };
    seatBuildings(group, terrain, { find: k => byRow.get(k), streets, seats, mats: { solid: finish, brick: finish } });
    for (const [i, flag] of flags.entries()) {
      assert.ok(flag.userData.rows.every(id => id === row));
      const top = point(flag, 0);
      assert.ok(Math.abs(top.y - initial[i].y - base) < .0001);
      assert.ok(group.userData.flags[i](view, { position: top }, 1, wind));
      assert.deepEqual(point(flag, 0), top);
      assert.ok(flag.geometry.attributes.position.array.every(Number.isFinite));
    }
  }
});
