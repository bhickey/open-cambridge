import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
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

test("accepting a preview hides the neighborhood card before drawing without a HUD refresh", () => {
  const source = readFileSync(new URL("./walk.js", import.meta.url), "utf8");
  const declaration = (name) => source.match(new RegExp(`^function ${name}\\([^\n]*\\) \\{[\\s\\S]*?\n\\}`, "m"))?.[0];
  const previewTrip = declaration("previewTrip");
  assert.ok(previewTrip);

  const streetCard = { hidden: false };
  const map = { toggleAttribute: (name, enabled) => { map[name] = enabled; } };
  const draws = [];
  const state = {
    $: (id) => ({ map, mapLocation: streetCard })[id],
    tripMap: { draw: () => draws.push({ hidden: streetCard.hidden, route: state.planned }) },
    planned: null,
    lastUI: 123,
    dirty: false,
  };
  const preview = runInNewContext(
    [previewTrip, declaration("drawTripPreview"), "previewTrip"].join("\n"), state,
  );

  const first = { legs: [] }, replacement = { legs: [{ points: [] }] };
  preview(first);
  preview(replacement);
  assert.equal(map["data-route"], true);
  assert.deepEqual(draws, [
    { hidden: true, route: first },
    { hidden: true, route: replacement },
  ]);
  assert.equal(state.dirty, false);

  preview(null);
  assert.equal(map["data-route"], false);
  assert.equal(draws.length, 2);
  assert.equal(state.lastUI, 0);
  assert.equal(state.dirty, true);
});
