import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { Box3, Group, Raycaster, Vector3 } from "three";
import { layerBytes } from "./memorial-buildings-finish.mjs";
import { illustrateBank, illustrateBankSteps } from "./memorial-layer.mjs";
import { hasEliotDeck } from "./eliot-clock.mjs";
import { createTerrain, seatBuildings } from "./terrain.js";
import data from "../walk/memorial-buildings.json" with { type: "json" };

const row = 16957;
const read = name => readFileSync(new URL("../" + name, import.meta.url));
const b = JSON.parse(gunzipSync(read("walk/sites.dat"))).B.find(b => b[4] === row);
const record = data.find(r => r[0] === row);
const byRow = new Map([[row, b]]);
const records = new Map([[row, record]]);

test("the Eliot cupola requires the illustrated E-3 deck and its current owner", () => {
  assert.equal(b[0], "437-13");
  assert.equal(b[6][3], "E-3");
  assert(hasEliotDeck(record));
  assert(!hasEliotDeck(record.with(7, "other")));
  assert(!hasEliotDeck(record.with(5, [...record[5], -24254, -27855, 912])));
  const shifted = record[5].map((value, i) => i % 3 ? value : value + 5);
  assert(!hasEliotDeck(record.with(5, shifted)));
  for (const [near, skip, reserved, studies] of [
    [[], [], [], records],
    [[b], [b[0]], [], records],
    [[b], [], [row], records],
    [[b], [], [], new Map()],
    [[b.with(0, "other")], [], [], records],
  ]) {
    const group = new Group();
    assert.equal(illustrateBank(group, near, byRow, studies, new Set(skip), new Set(reserved)).size, 0);
    assert.equal(group.children.length, 0);
  }
});

test("the Walk bank seats both dials and the vane on Eliot House, including picking", async t => {
  // Exercise the same bank assembly as Walk. Only texture painting needs a browser.
  const prior = globalThis.OffscreenCanvas;
  globalThis.OffscreenCanvas = class {};
  t.after(() => {
    if (prior === undefined) delete globalThis.OffscreenCanvas;
    else globalThis.OffscreenCanvas = prior;
  });
  const group = new Group(), renderer = { initTexture() {} };
  const draw = illustrateBankSteps(group, [b], byRow, records, new Set(), new Set(), renderer, ids => {
    const worker = { terminate() {} };
    queueMicrotask(() => worker.onmessage({ data: new Uint8Array(ids.length * layerBytes) }));
    return worker;
  });
  let result = draw.next();
  while (!result.done) result = draw.next(await result.value);
  assert.deepEqual(result.value, new Set([row]));
  const towers = group.children.filter(m => m.name === "Eliot House belfry");
  assert.equal(towers.length, 1);
  const [tower] = towers, { index, attributes } = tower.geometry;
  assert.equal(tower.userData.rows.length, index.count / 3);
  assert.ok(index.count / 3 < 5500);
  assert.ok(tower.userData.rows.every(r => r === row));
  assert.deepEqual(tower.userData.buildingRows, [[0, row]]);
  const p = attributes.position, y = Array.from({ length: p.count }, (_, i) => p.getY(i));
  const terrain = createTerrain(JSON.parse(read("data/terrain.json")));
  const sites = seatBuildings(group, terrain, { find: id => byRow.get(id), streets: null, mats: {} });
  const { base } = sites.get(b);
  assert.ok(base > 0);
  assert.ok(y.every((h, i) => Math.abs(p.getY(i) - h - base) < .001));
  const bounds = new Box3().setFromObject(tower);
  assert.ok(Math.abs(bounds.max.y - base - 144.8) < .01);
  assert.ok(bounds.min.y > base + 64 && bounds.min.y < base + 66);
  const center = new Vector3(-2425.41, base + 74.55, 2785.52);
  for (let i = 0; i < 4; i++) {
    const angle = i * Math.PI / 2 + Math.atan2(.5327, .8463);
    const dir = new Vector3(Math.cos(angle), 0, -Math.sin(angle));
    // Trace from just inside the two surveyed chimney stacks at 19–24 ft.
    const origin = center.clone().addScaledVector(dir, -18);
    const [hit] = new Raycaster(origin, dir).intersectObject(group);
    if (i % 2) {
      // The two walls directly facing the chimney stacks retain their brick.
      assert.ok(hit && hit.object !== tower);
      assert.ok(hit.point.distanceTo(center) < 16);
      continue;
    }
    assert.ok(hit?.object === tower, "side " + i + ", nearest surface " + hit?.distance);
    assert.equal(hit.object.userData.rows[hit.faceIndex], row);
    assert.ok(hit.point.distanceTo(center) > 16);
  }
});
