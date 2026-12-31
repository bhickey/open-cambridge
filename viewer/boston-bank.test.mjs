import assert from "node:assert/strict";
import test from "node:test";
import { Group, ShaderLib } from "three";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { finishNow } from "./slices.mjs";
import { bostonBank } from "./boston-bank.mjs";
import { handDrawn, hazy } from "./boston.mjs";
import { basinLanding } from "./memorial-shore.mjs";

const { shore } = JSON.parse(gunzipSync(readFileSync(new URL("../walk/boston.json.gz", import.meta.url))));
const group = new Group();
finishNow(bostonBank(group, shore, handDrawn, hazy));
const wall = group.getObjectByName("Boston shore");
const { position: p, planted } = wall.geometry.attributes;

test("the survey still closes the bank at every measured point", () => {
  const points = new Map();
  for (let i = 1; i < p.count; i += 2) {
    assert.equal(p.getY(i-1), -7);
    assert.equal(p.getX(i), p.getX(i-1));
    assert.equal(p.getZ(i), p.getZ(i-1));
    assert.equal(planted.getX(i), planted.getX(i-1));
    points.set([p.getX(i),-p.getZ(i),p.getY(i)].join(), planted.getX(i));
  }
  for (const line of shore) for (let i = 0; i < line.length; i += 3) {
    const key = [line[i],line[i+1],Math.fround(line[i+2]/10)].join();
    assert.ok(points.has(key), key);
  }
});

test("the exposed face across from the Cambridge bank gets cover while landings stay open", () => {
  let near = 0, bare = 0, wharf = 0;
  for (let i = 1; i < p.count; i += 2) {
    const x = p.getX(i), y = -p.getZ(i), mask = planted.getX(i);
    if (Math.hypot(x+2391,y+3586) < 105) {
      assert.equal(mask, 1);
      near++;
    }
    if (handDrawn(x,y,12) || basinLanding(x,y,12)) {
      assert.equal(mask, 0);
      bare++;
    }
    if (x > 11000) {
      assert.equal(mask, 0);
      wharf++;
    }
  }
  assert.ok(near > 10 && bare > 0 && wharf > 0, [near,bare,wharf].join());
  const crowns = group.children.filter(m => m !== wall);
  assert.ok(crowns.length > 0 && crowns.length < 64);
  let faces = 0, bushes = 0;
  for (const m of crowns) {
    const { position } = m.geometry.attributes;
    faces += m.geometry.index.count/3;
    for (let i = 0; i < position.count; i += 4) {
      const x = (position.getX(i)+position.getX(i+1))/2;
      const y = -(position.getZ(i)+position.getZ(i+1))/2;
      if (Math.hypot(x+2391,y+3586) < 85) bushes++;
      assert.ok(!handDrawn(x,y,4) && !basinLanding(x,y,4), [x,y].join());
    }
  }
  assert.ok(bushes > 12 && faces < 24000);
});

test("the bank keeps Boston haze and blends the turf into the original wharf finish", () => {
  const shader = { ...ShaderLib.lambert, uniforms: {} };
  wall.material.onBeforeCompile(shader);
  assert.match(shader.vertexShader, /greenBank = planted/);
  assert.match(shader.fragmentShader, /mix\(masonry,diffuseColor.rgb,greenBank\)/);
  assert.ok(shader.uniforms.shoreBed && shader.uniforms.turfTile && shader.uniforms.bostonHaze);
});
