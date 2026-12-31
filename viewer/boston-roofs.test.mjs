import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { Color } from "three";
import { raise } from "./boston.mjs";
import { finishNow } from "./slices.mjs";

test("Boston swatches line up with exposed roof rings, including separate upper decks", () => {
  const { buildings, roofColors } = JSON.parse(
    gunzipSync(readFileSync(new URL("../walk/boston.json.gz", import.meta.url))),
  );
  assert.equal(roofColors.length, buildings.length);
  let matched = 0, lower = 0, upper = 0, separate = 0, absent = 0;
  for (const [i, [, steps]] of buildings.entries()) {
    const levels = roofColors[i];
    if (!levels) continue;
    assert.equal(levels.length, steps.length);
    for (const [k, [, rings]] of steps.entries()) {
      assert.equal(levels[k].length, rings.length);
      for (const [j, value] of levels[k].entries()) {
        if (value === null) {
          absent++;
          continue;
        }
        assert.ok(Number.isInteger(value) && value > 0 && value <= 0xffffff);
        matched++;
        if (k) upper++;
        if (k + 1 < steps.length) lower++;
        if (j) separate++;
      }
    }
  }
  assert.ok(matched > 8000 && upper > 900 && lower > 300 && separate > 50);
  assert.ok(roofColors.includes(null) && absent > 0);
});

const rect = (x, y, width, depth) =>
  [x, y, x + width, y, x + width, y + depth, x, y + depth].map(v => 2 * v);
const buildings = [
  [3, [[25, [rect(5650, -10150, 43, 34)]]]],
  [4, [[51, [rect(5720, -10150, 132, 80)]],
       [76, [rect(5740, -10140, 32, 60), rect(5790, -10140, 44, 60)]]]],
  [3, [[55, [rect(5890, -10150, 59, 65)]]]],
];

const paintOf = () => [0x4e81ad, true];
const swatches = [[[0x95522a]], [[0x828495], [0xc9d1d4, null]], null];
const linear = hex => new Color(hex).toArray().map(v => Math.round(255 * v));

for (const detailed of [false, true]) {
  test("Boston " + (detailed ? "High" : "Light") + " changes only sampled roof RGB and keeps glass intact", () => {
    const render = (roofColors) => {
      const city = finishNow(raise({ buildings, paintOf, detailed, roofColors }));
      const mesh = city.tile(5650, -10150).walls.mesh();
      return { attributes: mesh.geometry.attributes, roofAt: city.roofAt };
    };
    const old = render(), next = render(swatches);
    const a = old.attributes, b = next.attributes;
    for (const key of Object.keys(a))
      if (key !== "color") assert.deepEqual(a[key].array, b[key].array);
    const hits = new Set();
    for (let i = 0; i < a.position.count; i++) {
      const x = a.position.getX(i), height = a.position.getY(i);
      const oldColor = Array.from(a.color.array.subarray(4 * i, 4 * i + 4));
      const color = Array.from(b.color.array.subarray(4 * i, 4 * i + 4));
      assert.equal(color[3], oldColor[3]);
      if (a.normal.getY(i) === 0 || x >= 5890 || (height > 79 && x >= 5790)) {
        assert.deepEqual(color, oldColor);
        continue;
      }
      const expected = x < 5700 ? 0x95522a : height > 79 ? 0xc9d1d4 : 0x828495;
      assert.deepEqual(color.slice(0, 3), linear(expected));
      hits.add(expected);
    }
    assert.equal(hits.size, 3);
    for (const x of [5660, 5725, 5755, 5814, 5907])
      assert.equal(next.roofAt(x, -10120), old.roofAt(x, -10120));
  });
}

test("Omitting an authored building never shifts the next building’s samples", () => {
  const city = finishNow(raise({
    buildings, paintOf, roofColors: swatches, skip: ring => ring === buildings[0][1][0][1][0],
  }));
  assert.equal(city.roofAt(5660, -10120), -Infinity);
  assert.equal(city.roofAt(5755, -10120), 80);
  const { color, position, normal } = city.tile(5650, -10150).walls.mesh().geometry.attributes;
  let count = 0;
  for (let i = 0; i < position.count; i++) {
    if (position.getY(i) !== 80 || position.getX(i) >= 5790 || normal.getY(i) < 1) continue;
    assert.deepEqual(Array.from(color.array.subarray(4 * i, 4 * i + 3)), linear(0xc9d1d4));
    count++;
  }
  assert.ok(count > 0);
});
