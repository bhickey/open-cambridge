import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import { readCity } from "./context.js";
import { ensureTiles, houses, shellInputs } from "./houses.js";
import { dimensions, wallPlanes, fallback } from "./building-geometry.mjs";
import { drawStudy, residentialFronts } from "./homes/index.mjs";
import { fittedSunroom, sunroomRow as row, driveGarage, drivePanels } from "./homes/sunroom.mjs";
import { houseBatch } from "./homes/batch.mjs";
import { local, point } from "./homes/frame.mjs";
import { setCanvasFactory } from "./facades.js";
import { createTerrain, seatBuildings, buildingSite } from "./terrain.js";

const read = path => readFileSync(new URL("../" + path.split("?")[0], import.meta.url));
const { b, P, streets, model, survey, x, y, garage } = await (async () => {
  const previous = globalThis.fetch;
  globalThis.fetch = async path => new Response(read(path));
  try {
    const { B, P, streets } = await readCity();
    const b = B.find(b => b[4] === row);
    const x = b.box[2] + 16, y = (b.box[1]+b.box[3])/2;
    assert.equal(await ensureTiles(x,y),0);
    const shape = plain => shellInputs([b],x+400,y,undefined,undefined,plain).houses[0].model;
    return { b,P,streets,x,y,model:shape(false),survey:shape(true),garage:B.find(item=>driveGarage(item)) };
  } finally {
    globalThis.fetch = previous;
  }
})();

test("the sunroom fits only its original illustrated mesh", () => {
  assert.ok(fittedSunroom(b, model));
  assert.equal(fittedSunroom(b, survey), undefined);
  assert.equal(fittedSunroom(b, null), undefined);
  assert.equal(fittedSunroom(b.with(0,"different"), model), undefined);
  assert.equal(fittedSunroom(b.with(4,row+1), model), undefined);
  const changed = structuredClone(model);
  changed.vertices[0] += .05;
  assert.equal(fittedSunroom(b, changed), undefined);
});

function study(fine) {
  const { paint, spec } = fittedSunroom(b,model);
  const { faces } = wallPlanes(model, dimensions(model), b[7]?.[2], b[8]?.[2], null, () => {});
  const batch = houseBatch(120);
  const drawing = drawStudy(b,faces,paint,spec,batch,streets,fine,()=>0);
  return { batch, drawing };
}

test("an open porch carries the glazed upper room, with a bay and two service stairways", () => {
  const original = structuredClone(model);
  for (const fine of [true,false]) {
    const { batch, drawing } = study(fine), { frame, shell, windowSeat } = drawing;
    assert.ok(drawing.ownAttic);
    const floor = shell.filter(([, , reg]) => reg === frame.reg);
    assert.ok(floor.length && floor.every(([tri]) => tri.every(v => v[2] >= 11.759)));
    const position = item => local(frame,item[1],item[2]);
    const trim = batch.trim;
    for (const item of [...trim,...batch.panes,...batch.footings]) {
      assert.equal(item[0],row);
      assert.ok(item.slice(1,9).every(Number.isFinite));
      assert.ok(item.slice(6,9).every(n => n > 0));
    }
    const tread = t => t[7] < .13 && t[6] > 3 && t[8] > .45 && t[3] < 2.67;
    const steps = trim.filter(tread).map(position);
    assert.ok(steps.filter(([a,d]) => a < 6 && d>0).length >= 2);
    assert.ok(steps.filter(([a,d]) => a > 31 && d < -20 && d > -40).length >= 2);
    assert.ok(steps.filter(([a,d]) => d < -48).length >= 2);
    assert.ok(trim.some(t => t[7] > 7 && position(t)[0] < 5 && position(t)[1] < -4.75));
    const panes = batch.panes.filter(t => t[3] < 11 && position(t)[0] > frame.width);
    assert.ok(panes.some(t => position(t)[1] > -3.1));
    assert.ok(panes.some(t => t[4] < .9 && t[4] > .45));
    assert.ok(batch.panes.filter(t => t[3] > 14 && position(t)[1] > 0).length >= 8);
    assert.ok(windowSeat.x > windowSeat.frame.width - 3);
  }
  assert.deepEqual(model,original);
});

test("the dog sits inside the last upper sash, following the house grade and picking row", t => {
  const noop = () => {}, gradient = () => ({ addColorStop: noop });
  const pixels = () => ({ data: new Uint8ClampedArray(384*512*4) });
  const ctx = new Proxy({createImageData:pixels,getImageData:pixels,createLinearGradient:gradient,createRadialGradient:gradient},
    {get:(o,k) => o[k] ?? noop,set:() => true});
  setCanvasFactory((width,height) => ({width,height,getContext:() => ctx}));
  t.after(() => setCanvasFactory(null));
  const terrain = createTerrain(JSON.parse(read("data/terrain.json")));
  const base = buildingSite(b,terrain,streets).base;
  const detail = { entry:250, windows:210, trim:150, facadeCell:130, residential:230 };
  const mats = {};
  for (const k of ["shingle","boards","brick","solid","glass","grass","walk","stone","trim","frames"])
    mats[k] = {mat:new T.MeshLambertMaterial()};
  const seat = study(true).drawing.windowSeat;
  for (const plain of [false,true]) {
    const group = new T.Group(), appearances = new Map();
    const homes = !plain && residentialFronts(group,mats,streets,detail,P,new T.Group(),x,y,
      (_,e,n) => terrain.elevationAt(e,n)-base);
    houses(group,[b],new Set(),mats,plain,streets,x,y,null,null,null,null,detail,appearances,null,homes || null);
    seatBuildings(group,terrain,{find:id => id===row ? b : null,streets,mats,appearances,plain});
    const dog = group.getObjectByName("Window seat");
    if (plain) {
      assert.equal(!!dog,false);
      continue;
    }
    assert.ok(dog && dog.userData.rows.every(id => id === row));
    const p = dog.geometry.attributes.position;
    let tip = -Infinity, crown = -Infinity;
    for (let i=0; i<p.count; i++) {
      const [a,d] = local(seat.frame,p.getX(i),-p.getZ(i));
      if (p.getY(i) >= base + seat.y) assert.ok(Math.abs(a-seat.x) < seat.w/2);
      crown = Math.max(crown,p.getY(i)-base-seat.y);
      tip = Math.max(tip,d);
    }
    assert.ok(crown > 1 && crown < seat.h*.5);
    assert.ok(tip < .18 && tip > -.3);
    const [e,n] = point(seat.frame,seat.x,5);
    const ray = new T.Raycaster(new T.Vector3(e,seat.y+base+1,-n),new T.Vector3(-seat.frame.u,0,seat.frame.v));
    assert.ok(ray.intersectObject(dog).length);
  }
});

test("the driveway door belongs only to the clear face of the mapped outbuilding", () => {
  assert.equal(garage?.[2],"OUTBLDG");
  assert.equal(driveGarage(b),undefined);
  assert.equal(driveGarage(garage.with(0,"other")),undefined);
  assert.equal(driveGarage(garage,model),undefined);
  const shape = fallback(garage), terrain = createTerrain(JSON.parse(read("data/terrain.json")));
  const {faces} = wallPlanes(shape,dimensions(shape),null,null,null,()=>{});
  const batch = houseBatch(120), base = buildingSite(garage,terrain,streets).base;
  const fit = next => drivePanels(garage,faces,batch,true,(_,e,n)=>terrain.elevationAt(e,n)-base,next,[]);
  assert.equal(fit({hit:()=>true}),undefined);
  assert.equal(batch.trim.length,0);
  const result = fit(null);
  assert.ok(result.door.width>7.9 && result.door.width<8.1);
  assert.ok(result.shell.length>faces.length);
  assert.ok(batch.trim.length>6 && batch.trim.every(item=>item[0]===garage[4]));
});
