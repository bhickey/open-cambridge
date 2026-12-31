// A residential illustration. The submitted views are private. Work in
// feet relative to the fitted wall planes, retaining the original roof.
import * as T from "three";
import { HOME } from "../rooms.js";
import { dogModel } from "../dog-model.mjs";
import { current } from "./identity.mjs";
import { signature } from "./roof-levels.mjs";
import { opening } from "../outbuildings/opening.mjs";
import { panels } from "../outbuildings/finish.mjs";
import { point, planes, wallFrame, openWalls, backing, recess } from "./frame.mjs";
import { door, rail, sconce, stairs, windowGroup } from "./joinery.mjs";

const trim = 0xf3f0e9, cladding = 0x7091b2, shadow = 0x45637e, doorGreen = 0x445846;
export const sunroomRow = 10187;
const spec = { sunroom:true, main:5, bearing:99.03, pattern:"plain", floors:[2.67,12.15] };

export function fittedSunroom(b, model) {
  // The ordinary facade owns a missing or changed mesh.
  if (!current || !model || b[4] !== sunroomRow || b[0] !== "208-13" || b[6]?.[0] !== "2010-04-14" ||
      b[5].length !== 1 || b[5][0][1] !== 100 || signature(model) !== 2149182261) return;
  return { spec, paint:{ wall:"#7091b2", trim:"#f3f0e9", accent:"#445846", sash:"#f3f0e9" } };
}

function returnWall(frame, a, b) {
  const [X,Y] = point(frame,...a), [x,y] = point(frame,...b);
  const width = Math.hypot(x-X,y-Y);
  return { X,Y, u:(y-Y)/width, v:(X-x)/width, width,reg:frame.reg };
}

function landing(p, x, width, y, depth) {
  p.box(x,-.12,depth/2,width,y-.20,depth,shadow);
  if (p.fine) for (let i=0; i<5; i++)
    p.box(x,.09+i*.44,depth/2,width+.03,.4,depth+.032,cladding);
  p.box(x,y-.35,depth/2,width+.06,.24,depth+.04,trim);
  p.box(x,y-.11,depth/2,width+.12,.11,depth+.12,0xbab2a3);
}

// A shallow gray stone course around the raised ground floor.
function foundation(p, a, b) {
  const width=b-a, mid=(a+b)/2;
  p.box(mid,-.15,.033,width,2.21,.135,0x918c80);
  if (!p.fine) return;
  const shades=[0x605f5b,0x756f64,0x555758,0x66645d,0x6c6a62];
  for (let i=0; i<3; i++) {
    const count=Math.ceil(width/(i===1 ? 2.53 : 2.94));
    let left=a;
    for (let k=0;k<count;k++) {
      const right=a+width*(k+1)/count+(k+1<count ? .34*Math.sin(i*82+k*47) : 0);
      p.box((left+right)/2,.065+i*.66,.128,right-left-.067,.59,.096,shades[(k+3*i)%shades.length]);
      left=right;
    }
  }
}

// A canted bay under the straight upper row. Its three lower lights
// follow the photographed sill, with divided sash only on the upper half.
function bay(shell, f, brush) {
  const outline = [[13.53,.02],[17.02,1.87],[22.38,1.87],[25.93,.02]];
  for (let i=1; i<outline.length; i++) {
    const g = returnWall(f,outline[i-1],outline[i]), p = brush(g), mid = g.width/2;
    backing(shell,g,0,g.width,0,.01,11.64);
    foundation(p,0,g.width);
    p.box(mid,11.29,.16,g.width+.21,.39,.47,trim);
    windowGroup(p,mid,2.67,g.width-.71,1,{h:5.74,sill:1.92,pattern:"three"});
  }
}

function porch(p, w) {
  const y = 2.67, end = 11.76;
  p.box(w/2,-.16,-2.5,w,y-.21,5,shadow);
  p.box(w/2,y-.39,-2.5,w+.12,.33,5.09,trim);
  p.box(w/2,y-.088,-2.49,w+.25,.088,5.18,0x95897a);
  p.box(w/2,end-.19,-2.5,w+.19,.23,5.24,0xccd4d2);
  for (const [base,h,d,c] of [[11.19,.75,.65,trim],[11.94,.24,.89,0xfefaf2],[12.18,.12,.99,shadow]]) {
    p.box(w/2,base,-.07,w+d,h,d,c);
    p.box(w-.07,base,-2.54,d,h,5.14,c);
    p.box(.07,base,-2.54,d,h,5.14,c);
  }
  const posts = [.41,6.11,12.46,w-.41];
  for (const x of posts) {
    p.box(x,y,-.32,.58,8.68,.58,trim);
    p.box(x,y,-.32,.77,.44,.77,trim);
    p.box(x,10.61,-.32,.78,.56,.78,trim);
    p.box(x,11.01,-.32,.9,.28,.9,trim);
  }
  for (let i=1;i<3;i++) rail(p,posts[i],posts[i+1],-.34,y);
  for (const x of [.41,w-.41]) rail(p,-4.9,-.34,x,y,true);
  stairs(p,3.26,4.94,.08,y,3.92);
  door(p,3.32,y,-5,3.82,doorGreen);
  sconce(p,5.91,9.35,-5);
  for (const x of [9.49,15.47]) windowGroup(p,x,y,3.91,1,{z:-5,pattern:"three",h:5.6});
  for (const x of [4.86,13.91])
    windowGroup(p,x,12.15,8.74,3,{pattern:"parlor",h:5.38,sill:2.31});
  for (const x of [.18,9.39,w-.18]) p.box(x,14.35,.15,.24,6.03,.29,trim);
  // Two long panes and a painted downpipe divide the enclosed porch.
  p.box(9.38,11.82,.43,.27,10.41,.24,0x9aa8ad);
  p.box(w/2,20.17,.19,w+.64,1.41,.54,trim);
  p.box(w/2,21.48,.44,w+1.03,.31,1.19,0xfffcf7);
  p.box(w/2,21.79,.62,w+1.09,.15,1.22,0x6f7578);
}

function gable(p, x, top, width) {
  windowGroup(p,x,22.87,9.09,3,{pattern:"triplet",sill:.5,h:5.22});
  p.box(x,28.65,.17,9.61,.39,.53,trim);
  p.box(x,29.04,.21,9.99,.16,.73,trim);
  p.box(x,31.22,.12,1.75,2.09,.29,trim);
  p.box(x,31.4,.28,1.42,1.71,.12,0x404a56);
  for (let i=0;i<7;i++) p.box(x,31.48+i*.236,.372,1.4,.078,.1,0x9caab2);
  for (const s of [-1,1]) {
    const k = (top-22.69)/width;
    p.box(x+s*width/2,top-(top-22.69)/2-.47,.18,width,.58,.54,trim,-s*k);
    p.box(x+s*width/2,top-(top-22.69)/2+.09,.41,width+.18,.24,.8,trim,-s*k);
  }
}

function sideDoor(f, p) {
  // The garage-side flight runs along the driveway, with the lamp
  // alongside the door and a white return rail at the far end.
  const top = 2.67, x = 30.36;
  landing(p,x,6.18,top,3.63);
  door(p,x,top,.04,3.89,doorGreen);
  sconce(p,x-2.47,9.14,.04);
  rail(p,x-3.09,x+3.09,3.47,top);
  rail(p,.1,3.47,x+2.98,top,true);
  for (const u of [x-3.09,x+3.05]) {
    p.box(u,top,3.45,.32,3.19,.32,trim);
    p.box(u,top+3.19,3.45,.47,.19,.47,trim);
  }
  return returnWall(f,[x-3.09,0],[x-3.09,3.63]);
}

// Inside the right-hand sash the lower pane stays clear. Use a real
// recess so the dog remains behind the casing even at grazing angles.
function casement(p, x, bottom, w, h) {
  for (const sign of [-1,1]) {
    p.box(x+sign*(w/2-.13),bottom,.1,.29,h,.4,trim);
    p.box(x+sign*(w/2-.13),bottom,-1.98,.21,h,4.12,0x8f8778);
  }
  p.box(x,bottom-.12,.09,w+.23,.27,.54,trim);
  p.box(x,bottom+h-.14,.12,w+.17,.29,.48,trim);
  p.box(x,bottom+h*.5-.07,.18,w-.1,.16,.19,trim);
  // Place the cushion below the short sill. The forelegs stay inside
  // the room while the head clears the meeting rail from street level.
  p.box(x,bottom-.12,-.27,w,.21,.7,0xe2d9c9);
  p.box(x,bottom-1.24,-2.02,w,.22,3.97,0x8c7461);
  p.box(x,bottom-1.07,-2.02,w-.2,.07,3.88,0xe4d4b9);
  for (const s of [-1,1]) {
    p.box(x+s*(w/2-.24),bottom,-.365,.24,h*.52,.38,0x787169);
    p.box(x+s*(w/2-.33),bottom,-.34,.125,h*.52,.29,0xc0b3a4);
  }
  p.box(x,bottom+h-.2,-1.99,w,.12,4.15,0x928473);
  p.box(x,bottom-1.32,-3.97,w,h+1.32,.12,0x8e876e);
  p.glass(x,bottom-.53,-3.82,w-.22,h*.64,0x60554b,
    [13,9,p.row%997,HOME],[0,3.75,w-.22,h*.64]);
  p.glass(x,bottom+h*.5+.04,.204,w-.52,h*.5-.23,0x394e5c,
    [13,9,p.row%997,HOME],[0,6.21,w-.52,h*.5-.23]);
}

export function sunroom(ctx, main) {
  const front = ctx.use(0), side = ctx.use(1,9), right = ctx.use(2,9),
    left = ctx.use(6,189), back = ctx.use(16,279), wing = ctx.use(15,189);
  if (!front || !side || !right || !left || !back || !wing ||
      Math.abs(main.width-18.74)>.04 || Math.abs(right.width-5)>.04) return;
  const brush = f => ({ ...ctx.brush(f), trim, rail:trim, sash:trim, tread:0xb6b2a8, riser:0xccc8be });
  const p = brush(main), g = brush(front), d = brush(side), r = brush(back);
  let shell = openWalls(ctx.faces,new Map([[main.reg,11.76],[left.reg,11.76],[right.reg,11.76]]),
    [{reg:left.reg,front:main,depth:5}]);
  backing(shell,main,0,main.width,-5,0,11.76);
  porch(p,main.width);
  windowGroup(brush(right),2.5,12.15,4.68,2,{h:5.38,sill:2.31});
  windowGroup(brush(left),left.width-2.5,12.15,4.68,2,{h:5.38,sill:2.31});
  bay(shell,front,brush);
  windowGroup(g,17.79,12.15,7.59,2,{h:5.38,sill:2.31});
  const x=23.58, y=14.46, w=3.73, h=5.38;
  shell = recess(shell,front,x-w/2,x+w/2,y+h,4.08,y,true);
  casement(g,x,y,w,h);
  g.box(19.73,20.16,.21,12.73,1.42,.58,trim);
  g.box(19.73,21.49,.49,13.18,.32,1.25,trim);
  g.box(19.73,21.81,.59,13.28,.17,1.26,0x777d7e);
  gable(g,12.85,35.84,13.09);

  d.box(side.width/2,20.61,.18,side.width,1.28,.55,trim);
  d.box(side.width/2,21.86,.54,side.width+.48,.29,1.21,trim);
  d.box(side.width/2,22.14,.67,side.width+.58,.22,1.31,0x747a7d);
  for (const x of [5.71,18.88]) {
    d.box(x,.36,.2,2.67,1.43,.11,trim);
    d.box(x,.49,.272,2.41,1.18,.068,0x303942);
    for (const u of [-.42,.42]) d.box(x+u,.5,.331,.064,1.16,.089,trim);
  }
  const stair = sideDoor(side,d);
  stairs(brush(stair),1.81,3.52,0,2.67,3.91,trim,false,[1]);
  landing(r,3.55,5.42,2.67,3.1);
  door(r,3.55,2.67,.03,3.84,doorGreen);
  rail(r,.15,2.98,.97,2.67,true);
  rail(r,.15,2.98,6.13,2.67,true);
  stairs(r,3.55,4.86,3.1,2.67,3.88);

  for (const [f,a,b] of [[side,0,side.width],[back,0,back.width],[left,0,left.width-5],[wing,0,wing.width]]) {
    const pen=brush(f);
    foundation(pen,a,b);
    pen.box((a+b)/2,2.03,.11,b-a,.19,.24,shadow);
    pen.box((a+b)/2,11.39,.12,b-a,.32,.3,trim);
    pen.box((a+b)/2,21.84,.17,b-a,.53,.57,trim);
  }
  for (const [pen,lower,upper] of [
    [d,[4.08,12.18,20.39,36.19],[4.08,12.18,20.39,29.73,36.19]],
    [r,[10.24,16.41,22.68],[3.55,10.24,16.41,22.68]],
    [brush(left),[4,11.51,19.14],[4,11.51,19.14]],
    [brush(wing),[4.37,12.24],[4.37,12.24]],
  ]) {
    for (const a of lower) windowGroup(pen,a,2.67,3.59,1,{pattern:"three",h:5.65});
    for (const a of upper) windowGroup(pen,a,12.15,3.56,1,{h:5.26,sill:2.34});
  }
  for (const x of [16.51,20.99,25.4]) windowGroup(d,x,22.78,3.14,1,{h:3.88,sill:1.11});
  gable(r,12.93,35.87,13.02);

  return {
    shell, caps:[], frame:main, ownAttic:true, relief:[],
    walk:{ x:3.26, run:4, width:4.94, concrete:true },
    shrubs:[[8.29,4.81,3.78,3.53],[11.96,4.81,3.89,3.71],[15.64,4.8,3.89,3.58],
      [18.9,4.7,3.53,3.35],[21.76,.89,2.91,3.47]],
    windowSeat:{ frame:front,x,y,w,h },
  };
}

export function windowSeat(group, b, { frame, x, y, w, h }, fine) {
  const { geometry } = dogModel("pitbull",fine);
  const [X,Y]=point(frame,x,-1.78);
  geometry.rotateY(-Math.atan2(frame.u,frame.v)+.21);
  geometry.translate(X,y-1,-Y);
  const dog = new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true}));
  dog.name = "Window seat";
  dog.userData.rows = new Uint32Array(geometry.index.count/3).fill(b[4]);
  group.add(dog);
  const pane = new T.PlaneGeometry(w-.52,h*.5-.17);
  const [a,c]=point(frame,x,.192);
  pane.rotateY(Math.atan2(frame.u,-frame.v));
  pane.translate(a,y+h*.25+.045,-c);
  const glass=new T.Mesh(pane,new T.MeshBasicMaterial({
    color:0x9ab3be,transparent:true,opacity:.078,depthWrite:false,side:T.DoubleSide,
  }));
  glass.userData.rows = new Uint32Array(2).fill(b[4]);
  group.add(glass);
}

// The white panel door is on the existing, separately picked garage.
// The driveway ends at one portion of its front, short of a nearby wall.
export function driveGarage(b, model) {
  if (!current || model || b[4] !== 1934 || b[0] !== "999-1875" || b[2] !== "OUTBLDG" ||
      b[6] || b[9] || b.business || b[1] !== 9.3 || b[5].length !== 4) return;
  const ring = b[3][0][0];
  if (ring.length !== 14 || ring[0]-ring[2] !== 16 || ring[1]-ring[3] !== 113) return;
  return { driveGarage:true };
}

export function drivePanels(b, faces, batch, fine, riseAt, next, lines) {
  const walls = planes(faces).map(f => wallFrame(b,f)).filter(Boolean);
  const f = walls.find(g => Math.abs(g.width-11.413)<.02 && g.u>.98 && g.v<0);
  if (!f) return;
  const ends = [.9,8.87].flatMap(x => point(f,x)).map(v => Math.round(v*100));
  const door = opening(b,walls,ends,riseAt,next,lines);
  if (!door) return;
  const p = { ...batch.at(b[4],f), fine, trim:0xf2efea, wall:0xf4f4ec, accent:0xd4d8d6 };
  const shell = panels(faces,door,p);
  return { shell, door };
}
