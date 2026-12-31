import test from "node:test";
import assert from "node:assert/strict";
import { createNavigator } from "./navigation.mjs";
import { nearbyJunction } from "./walk-map-location.mjs";

const streets = [
  ["Main St", [-1200, 0, 0, 0]],
  ["Main St", [0, 0, 1200, 0]],
  ["Main St", [1200, 0, 3000, 0]],
  ["Third St", [0, 0, 0, 1000]],
  ["Fourth St", [1200, 0, 1200, 1000]],
  ["An unconnected crossing", [-400, -500, -400, 500]],
];
const nav = createNavigator(streets);

test("the closest connected cross street is the same in either travel direction", () => {
  const at = nav.nearest(-80, 0, { dx: 1, dy: 0 });
  const reversed = { ...at, dir: -at.dir };
  const third = { name: "Third St", x: 0, y: 0 };
  assert.deepEqual(nearbyJunction(nav, at, "Main St", 300), third);
  assert.deepEqual(nearbyJunction(nav, reversed, "Main St", 300), third);
});

test("it shows no cross street past the map's reach or at an unconnected crossing", () => {
  const at = nav.nearest(-80, 0, { dx: 1, dy: 0 });
  assert.equal(nearbyJunction(nav, at, "Main St", 70), null);
  const crossing = nav.nearest(-44, 0, { dx: 1, dy: 0 });
  assert.equal(nearbyJunction(nav, crossing, "Main St", 30), null);
});

test("the next junction becomes relevant as the viewer walks toward it", () => {
  const at = nav.nearest(100, 0, { dx: 1, dy: 0 });
  assert.deepEqual(nearbyJunction(nav, at, "Main St", 300), {
    name: "Fourth St", x: 120, y: 0,
  });
});
