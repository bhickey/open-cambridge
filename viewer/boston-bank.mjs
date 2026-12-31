// The surveyed land ends on a different polyline than the illustrated
// canopy. Even a few feet between them can put the whole retaining face
// *in front of* the shrubs when seen from Cambridge.
import * as T from "three";
import { basinLanding, plantingSteps, slopeFinish } from "./memorial-shore.mjs";
import shores from "../walk/memorial-waterfront.json" with { type: "json" };

// Only soften the reaches already planted on the Charles. The drawn line
// runs east to west, with the water on the right. Work in survey feet.
function plantedEdge() {
  const cells = new Map(), cell = x => Math.floor(x / 100), key = (i, j) => i * 1000 + j;
  for (const bank of [shores.bank, shores.east]) {
    for (let i = 1; i < bank.length; i++) {
      const [a,b] = bank[i-1], [c,d] = bank[i], length = Math.hypot(c-a,d-b);
      if (!length) continue;
      const segment = { a,b,length,u:(c-a)/length,v:(d-b)/length };
      for (let x = cell(Math.min(a,c)-16); x <= cell(Math.max(a,c)+16); x++)
        for (let y = cell(Math.min(b,d)-16); y <= cell(Math.max(b,d)+16); y++) {
          const k = key(x,y);
          if (!cells.has(k)) cells.set(k, []);
          cells.get(k).push(segment);
        }
    }
  }
  return (x,y) => {
    const nearby = cells.get(key(cell(x),cell(y)));
    if (!nearby) return null;
    let best = 16*16, found = null;
    for (const s of nearby) {
      const { a,b,length,u,v } = s;
      const t = Math.max(0,Math.min(length,(x-a)*u+(y-b)*v));
      const distance = (x-a-t*u)**2 + (y-b-t*v)**2;
      if (distance < best) { best = distance; found = s; }
    }
    return found;
  };
}

function bankFinish(shader) {
  slopeFinish(shader);
  // Keep the original masonry at wharves, bridge landings and the harbor.
  shader.vertexShader = "attribute float planted; varying float greenBank;\n" +
    shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\ngreenBank = planted;");
  shader.fragmentShader = "varying float greenBank;\n" + shader.fragmentShader
    .replace("#include <color_fragment>", "#include <color_fragment>\nvec3 masonry = diffuseColor.rgb;")
    .replace("#include <alphamap_fragment>", "diffuseColor.rgb = mix(masonry,diffuseColor.rgb,greenBank);\n#include <alphamap_fragment>");
}

export function* bostonBank(group, lines, keepOpen, hazy) {
  const nearest = plantedEdge(), cover = yield* plantingSteps(group);
  const edge = [], ix = [], mask = [];
  const clear = (x,y) => keepOpen(x,y,12) || basinLanding(x,y,12);
  let seed = 49183;
  const random = () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296);
  let count = 0;
  for (const line of lines) {
    for (let i = 0; i + 5 < line.length; i += 3) {
      if (++count % 48 === 0) yield;
      const [a,b,h,c,d,f] = line.slice(i,i+6);
      const length = Math.hypot(c-a,d-b), parts = Math.max(1,Math.ceil(length/14));
      // The terrain seam is fixed. Subdivide only to vary the finish and
      // root locations along long runs. The water and terrain never move.
      const start = edge.length/3;
      let planted = false;
      for (let j = 0; j <= parts; j++) {
        const t = j/parts, x = a+(c-a)*t, y = b+(d-b)*t, z = (h+(f-h)*t)/10;
        const plant = nearest(x,y) && !clear(x,y) ? 1 : 0;
        planted ||= !!plant;
        edge.push(x,-7,-y, x,z,-y);
        mask.push(plant,plant);
        if (j) {
          const k = start+2*j;
          ix.push(k-2,k,k+1,k-2,k+1,k-1);
        }
      }
      if (!planted) continue;
      // Root the low sprays on the measured face. Lean the upper stems
      // over the water, in loose groups, leaving breaks for wet soil.
      for (let along = random()*4; along < length; along += 2.6+random()*3.9) {
        const t = along/length, x = a+(c-a)*t, y = b+(d-b)*t;
        const side = nearest(x,y);
        if (!side || clear(x,y)) continue;
        const {u,v} = side, z = (h+(f-h)*t)/10;
        const cluster = .5+.25*Math.sin(x*.093+y*.07)+.25*Math.cos(y*.113-x*.064);
        const height = (z+5.3)*(.63+.54*cluster+.32*random());
        const reach = .65+.66*random();
        const angle = Math.atan2(v,u)+.48*(random()-.5);
        const foot = [x+v*reach,y-u*reach,-5.15];
        cover.spray(foot,angle,5.2+5.6*random(),height,random()<.48 ? 2 : 3,.47+.36*random(),.78);
        if (cluster > .35) cover.spray(foot,angle+.91,4.5+2.1*random(),height*.86,random()<.5 ? 6 : 7,.46+.26*random(),.35);
      }
    }
  }
  const bank = new T.BufferGeometry();
  bank.setAttribute("position",new T.Float32BufferAttribute(edge,3));
  bank.setAttribute("planted",new T.Float32BufferAttribute(mask,1));
  bank.setIndex(ix);
  bank.computeVertexNormals();
  const stone = new T.MeshLambertMaterial({ color: 0x8f8b80, side: T.DoubleSide });
  const wall = new T.Mesh(bank, hazy(stone, "shore", bankFinish));
  wall.name = "Boston shore";
  group.add(wall);
  cover.finish();
}
