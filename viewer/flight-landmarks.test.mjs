import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PerspectiveCamera } from "three";
import { readCity } from "./context.js";
import { droneCamera } from "./drone.mjs";
import { flightLandmarks, landmarkInView } from "./flight-landmarks.mjs";
import { createWalls } from "./roam.mjs";
import { createTerrain } from "./terrain.js";
import { riverCrossings, walkSurface } from "./walk-surface.mjs";

const world = {
  range: 8000, fog: 0, ground: () => 0, top: () => -Infinity, buildingAt: () => undefined, height: b => b[1],
};
const point = (name, x, y, level = 90, size = 100) => ({ name, x, y, level, size });
function camera(near = .1, far = 7000) {
  const cam = new PerspectiveCamera(61, 16 / 9, near, far);
  cam.position.set(0, 90, 0);
  cam.lookAt(0, 90, -1);
  return cam;
}

test("the rendered lens controls direction, distance, zoom and the centre of an offset view", () => {
  const cam = camera(8, 3000);
  const read = (p, extra) => landmarkInView(cam, [p], { ...world, ...extra });
  assert.equal(read(point("North", 0, 500)), "North");
  assert.equal(read(point("Behind", 0, -500)), "");
  assert.equal(read(point("Too near", 0, 6)), "");
  assert.equal(read(point("Too far", 0, 3010)), "");
  assert.equal(read(point("Outside the rendered area", 0, 1100), { range: 1000 }), "");
  assert.equal(read(point("In fog", 0, 2200), { fog: .001 }), "");
  assert.equal(read(point("Too small", 0, 2500, 90, 10)), "");
  assert.equal(read(point("Too high", 0, 200, 350)), "");
  assert.equal(read(point("Side", 220, 500)), "");
  cam.setViewOffset(1600, 900, 800, 0, 800, 900);
  assert.equal(read(point("Side", 260, 500)), "Side");
  assert.equal(read(point("North", 0, 500)), "");
  cam.clearViewOffset();
  assert.equal(read(point("Left", -80, 500)), "Left");
  cam.zoom = 3;
  cam.updateProjectionMatrix();
  assert.equal(read(point("Left", -80, 500)), "");
});

test("looking straight down from low altitude between samples identifies the actual bridge deck", () => {
  const [span] = riverCrossings.find(([s]) => s.name === "Anderson Memorial Bridge");
  const targets = flightLandmarks(new Map());
  const cam = new PerspectiveCamera(61, 390 / 844, .2, 7600);
  cam.up.set(0, 0, -1);
  for (const offset of [-21, 0, 21, 85]) {
    const [x, y] = span.place(300, offset);
    cam.position.set(x, span.deckLevel(300) + 32, -y);
    cam.lookAt(x, 0, -y);
    assert.equal(landmarkInView(cam, targets, world), offset === 85 ? "" : "Anderson Bridge");
  }
});

test("one central name holds through small jitter and clears immediately when out of view", () => {
  const cam = camera();
  const a = point("A", 10, 500), b = point("B", -14, 500);
  assert.equal(landmarkInView(cam, [b, a], world), "A");
  assert.equal(landmarkInView(cam, [a, b], world, "B"), "B");
  assert.equal(landmarkInView(cam, [a, { ...b, x: 135 }], world, "B"), "A");
  cam.lookAt(0, 90, 1);
  assert.equal(landmarkInView(cam, [a, b], world, "A"), "");
  assert.equal(landmarkInView(cam, [], world, "B"), "");
});

test("mapped walls, near rendered roofs, hills and dense canopy each obstruct a sight line", () => {
  const building = ["wall", 150, "BLDG", [[[-50, 4800, 50, 4800, 50, 5200, -50, 5200]]]];
  building.box = [-5, 480, 5, 520];
  const { buildingAt } = createWalls([building]);
  const target = point("Tower", 0, 900), cam = camera();
  const view = extra => landmarkInView(cam, [target], { ...world, ...extra });
  assert.equal(view({ buildingAt }), "");
  assert.equal(view({ buildingAt, height: () => 55 }), "Tower");
  assert.equal(view({ top: (x, y) => y > 100 && y < 150 ? 140 : -Infinity }), "");
  assert.equal(view({ ground: (x, y) => y > 200 && y < 250 ? 110 : 0 }), "");
  const crown = () => ({ radius: 24, tall: 25, center: 90 });
  assert.equal(view({ trees: [[0, 550, 25]], crown }), "");
  assert.equal(view({ trees: [[230, 550, 25]], crown }), "Tower");
  // The target is allowed to be inside its own footprint.
  assert.equal(landmarkInView(cam, [{ ...target, y: 510, building }], { ...world, buildingAt }), "Tower");
  assert.equal(landmarkInView(cam, [target, point("Beyond", 120, 900)], { ...world, buildingAt }, target.name), "Beyond");
});

test("a nearby crown blocks a vertical view of a smaller subject below", () => {
  const cam = camera(), target = point("Below", 0, 0, 10, 25);
  cam.up.set(0, 0, -1);
  cam.lookAt(0, 0, 0);
  assert.equal(landmarkInView(cam, [target], world), "Below");
  assert.equal(landmarkInView(cam, [target], {
    ...world, trees: [[0, 0, 17]], crown: () => ({ radius: 18, center: 40, tall: 15 }),
  }), "");
});

let catalog;
async function city() {
  if (catalog) return catalog;
  const read = file => readFileSync(new URL("../" + file.split("?")[0], import.meta.url));
  const saved = globalThis.fetch;
  globalThis.fetch = async file => new Response(read(file));
  const { B, water } = await readCity().finally(() => { globalThis.fetch = saved; });
  const terrain = walkSurface(createTerrain(JSON.parse(read("data/terrain.json")), water));
  terrain.raised = true;
  const points = flightLandmarks(new Map(B.map(b => [b[4], b])));
  const fields = { ...world, ground: terrain.elevationAt, buildingAt: createWalls(B).buildingAt, height: b => b[6]?.[4] || b[1] || 12 };
  catalog = { points, fields };
  return catalog;
}

test("city footprints and deck profiles identify a bridge, two towers and a dome through either drone camera", async () => {
  const { points, fields } = await city();
  assert.ok(new Set(points.map(p => p.name)).size > 75);
  assert.ok(points.every(p => Number.isFinite(p.x + p.y + p.size) && p.name.length < 40));
  for (const [name, x, y, z, east, north, up] of [
    ["Anderson Bridge", -3398, -3037, 180, -2994.1, -3286, 24.5],
    ["Memorial Church", -1245, -1482, 148, -1097, -1165.5, 131.4],
    ["City Hall", 1495, -4298, 167, 1714.8, -3966.9, 125.6],
    ["MIT Great Dome", 5600, -6980, 200, 5420, -6613, 125],
  ]) {
    const tilt = Math.atan2(up - z, Math.hypot(east - x, north - y));
    // Deliberately point the craft away from what its camera sees.
    const orbit = Math.PI, yaw = Math.atan2(east - x, north - y) - orbit;
    for (const seat of [true, false]) for (const aspect of [1280 / 760, 390 / 844, 740 / 390]) {
      const cam = new PerspectiveCamera(61, aspect, .2, 7600);
      const { eye, target } = droneCamera({ x, y, z, yaw }, { yaw, seat, orbit, elevation: (seat ? -.1 : -.27) - tilt, zoom: 1 });
      cam.position.set(eye[0], eye[2], -eye[1]);
      cam.lookAt(target[0], target[2], -target[1]);
      assert.equal(landmarkInView(cam, points, fields), name);
    }
  }
});

test("turning the camera alone changes the subject, clears it off target and restores it over the river", async () => {
  const { points, fields } = await city();
  const craft = { x: -3398, y: -3037, z: 180, yaw: Math.atan2(403.9, -249) - Math.PI };
  for (const aspect of [1280 / 760, 390 / 844, 740 / 390]) {
    const cam = new PerspectiveCamera(61, aspect, .2, 7600);
    let caption = "";
    for (const [east, north, up, expected] of [
      [-2994.1, -3286, 24.5, "Anderson Bridge"],
      [-3647, -3440.9, 24.5, ""], // Quarter turn, same pitch.
      [-2994.1, -3286, 560, ""], // Sky above the bridge.
      [-2994.1, -3286, 24.5, "Anderson Bridge"],
      [-2718, -3130, 43, "Weld Boathouse"],
      [-3416, -2077, 58, "SSJE Monastery"],
      [-5650, -2300, 20, "Eliot Bridge"],
      [-3290, -3440, 20, ""],
      [-2994.1, -3286, 24.5, "Anderson Bridge"],
    ]) {
      const dx = east - craft.x, dy = north - craft.y;
      const orbit = Math.atan2(dx, dy) - craft.yaw, elevation = -.1 - Math.atan2(up - craft.z, Math.hypot(dx, dy));
      const { eye, target } = droneCamera(craft, { yaw: craft.yaw, seat: true, orbit, elevation, zoom: 1 });
      cam.position.set(eye[0], eye[2], -eye[1]);
      cam.lookAt(target[0], target[2], -target[1]);
      for (let i = 0; i < 3; i++) {
        caption = landmarkInView(cam, points, fields, caption);
        assert.equal(caption, expected);
      }
    }
  }
});

test("Display contains the original style controls and the note follows the flight controls", () => {
  const html = readFileSync(new URL("./walk.html", import.meta.url), "utf8");
  const display = html.slice(html.indexOf('<details id="placeSettings">'), html.indexOf('</details>', html.indexOf('<details id="placeSettings">')));
  assert.match(display, /<summary>Display<\/summary>[\s\S]*id="style"[\s\S]*id="art"[\s\S]*id="raw"/);
  for (const id of ["style", "raw", "art"]) assert.equal(html.split('id="' + id + '"').length, 2);
  const source = readFileSync(new URL("./walk.js", import.meta.url), "utf8");
  assert.doesNotMatch(source, /(?:prepend|insertBefore|append)\(\$\("style"\)/, "resizing must not move the toggle out of Display");
  const drone = html.slice(html.indexOf('<section id="droneBar"'), html.indexOf('<div id="dronePads"'));
  assert.match(drone, /id="droneLand"[\s\S]*id="droneReturn"[\s\S]*role="status"[\s\S]*id="droneLandmark"/);
});
