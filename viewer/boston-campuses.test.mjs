import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { gunzipSync } from "node:zlib";
import { bostonSteps } from "./boston.mjs";
import { campuses, campusReplaced } from "./boston-campuses.mjs";
import { kit } from "./boston-landmarks.mjs";
import { finishNow } from "./slices.mjs";

const data = JSON.parse(gunzipSync(readFileSync(new URL("../walk/boston.json.gz", import.meta.url))));
const cities = [false,true].map(detailed => finishNow(bostonSteps({ data, detailed })));

test("High and Light agree on the campus rooflines, including the open courts", () => {
  const samples = [
    [1318,-9812,286.9], [1349,-9813,278.3], [1341,-9736,250], // Law stack, core, end wall
    [1313.6,-9831.5,228.45], [-2000.9,-3977.6,76],           // Law sills and McArthur corner hood
    [1250,-9817,112.4], [1435,-9850,62.5],                    // adjacent wings
    // Four vaults east of the law tower, with low channels between them.
    [1429.1,-9853.8,62.5], [1427.3,-9865.2,48.5], [1425.5,-9876.6,62.5],
    [1423.7,-9888,48.5], [1421.9,-9899.4,62.5], [1420.1,-9910.8,48.5], [1418.3,-9922.2,62.5],
    [-1490,-9370,107], [-1260,-9410,73],                       // The original arena and FitRec
    [-1083,-9307,260.4], [-980,-9410,208.9], [-1031,-9324,147],
    [-3109,-3672,64.4], [-3027,-3715,56.5],                  // Hamilton chimney and ridge
    [-2656,-3838,63.9], [-2548,-3838,56.5],                  // Mellon
    [-2090,-3849,98.2], [-2010,-3910,87.2], [-2060,-3905,-Infinity], [-2140,-3908,49], // McArthur court and McCollum
    [-1878,-4041,89.6], [-1938,-4260,68.7],                  // Tata's north and west wings
    [-2418,-4734,77.4], [-2418,-4644,49],                    // Klarman auditorium and entry
    [-2733,-4664,67.9], [-2807,-4655,81.5], [-2740,-4718,-Infinity],
  ];
  for (const city of cities) for (const [x,y,z] of samples)
    assert.equal(city.roofAt(x,y),z,`roof at ${x},${y}`);
});

test("the trees on the lawn remain, but trunks do not emerge from the new wings", () => {
  for (const city of cities) {
    const trunks = new Set();
    city.group.traverse(mesh => {
      if (!mesh.isInstancedMesh) return;
      const a = mesh.instanceMatrix.array;
      for (let i=0; i<mesh.count; i++) trunks.add(a[16*i+12] + "," + -a[16*i+14]);
    });
    assert.ok(trunks.has("-2791,-4716"));
    for (const p of ["-1914,-4274","-1984,-4275","-2483,-4776"]) assert.ok(!trunks.has(p));
  }
});

test("the campus illustrations replace seven unique shells and share the same roof index", () => {
  const affected = new Set();
  for (const [x,y] of campusReplaced) {
    const hits = data.buildings.filter(([,steps]) => {
      const ring = steps[0][1][0];
      let inside = false;
      for (let i=0, j=ring.length-2; i<ring.length; j=i,i+=2) {
        if ((ring[i+1]>2*y)!==(ring[j+1]>2*y) &&
            2*x<ring[i]+(2*y-ring[i+1])*(ring[j]-ring[i])/(ring[j+1]-ring[i+1])) inside=!inside;
      }
      return inside;
    });
    assert.equal(hits.length,1);
    affected.add(hits[0]);
  }
  assert.equal(affected.size,7);
  function model(detailed) {
    let vertices = 0;
    const tops=[], k=kit({ add() { vertices++; } });
    function block(ring,lo,hi,color,options) {
      k.prism(ring,lo,hi,color,options);
      tops.push([ring,hi]);
    }
    campuses({ k,block,tops,detailed });
    // The seven retired shells accounted for 865 High triangles.
    assert.ok(vertices/3 < (detailed ? 2400 : 2000));
    return tops;
  }
  assert.deepEqual(model(false),model(true));
});
