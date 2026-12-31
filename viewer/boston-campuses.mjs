// Boston's 3D model in Walk feet. See boston/river-exteriors.md for survey
// versions and how the roof shapes, walls and openings were interpreted.
import { front } from "./boston-fronts.mjs";
import { site } from "./boston-site.mjs";

export const campusReplaced = [
  [1333,-9825], [-1030,-9325],                        // Law, 10 Buick Street
  [-3027,-3715], [-2548,-3838], [-2054,-3905],        // Hamilton, Mellon, McArthur
  [-1860,-4091], [-2857,-4707],                       // Tata and Spangler
];

const slate = 0x50555d, limestone = 0xdfd5c2, brick = 0x875445, chalk = 0xeeeae0;
const windows = { style: front.brick, bay: 10, floor: 11, roof: slate };
const panes = { style: front.fins, glass: true, bay: 6.6, floor: 13, roof: 0xcccac2 };
const solid = roof => ({ windows: false, roof });
const both = [-1,1];

const westWing = [[-7,-130],[-157,-147],[-163,-95],[-52,-82],[-38,-102]];
const klarmanBase = [[-76,-82],[42,-78],[45,-73],[105,-64],[98,82],[25,84],[-87,72]];
function outline(x,y,r,points) {
  const s = Math.sin(r), c = Math.cos(r);
  return points.flatMap(([u,v]) => [x+u*c-v*s,y+u*s+v*c]);
}
// A few retained tree points are inside wings not covered by the old shells.
export const campusClearings = [
  outline(-1860,-4150,0,westWing), outline(-2418,-4734,-.025,klarmanBase),
];

function schoolOfLaw(ctx) {
  const { block, k, tops, detailed } = ctx;
  const { xy, rect, slab, ring, strip, surface } = site(ctx,1352,-9794,-.157);
  const buff = 0xc4b6a1, reveal = 0x5c5852;
  // C0HYN. The pale penthouses and stack stand above the window grids.
  slab(0,0,42.4,144,-4,240.5,buff,solid(0xb7b8b2));
  slab(0,52.9,42.4,38.2,240.5,250,buff,solid(chalk));
  slab(0,68.8,42.4,6.4,250,251.9,buff,solid(chalk));
  slab(0,-56.5,42.4,31,240.5,247.6,buff,solid(chalk));
  slab(-.2,-19.5,53,26,-4,278.3,0xb5a48b,solid(chalk));
  slab(-18,28.25,27,9.5,-4,251.8,buff,solid(chalk));
  block(k.round(...xy(-31,-23.6),4,8),-4,286.9,0x9c968c,solid(0x51483d));
  // Three vertical banks, separated on the west by the service riser.
  for (const side of both) {
    const u = side*31.5;
    for (const [a,b] of [[-63,-31],[-7.5,23.5],[33,64]]) {
      slab(side*26,(a+b)/2,11,b-a,75,227.9,buff,solid(chalk));
      tops.push([rect(side*26.6,(a+b)/2,11.8,b-a),228.45]);
      const [v,w] = side > 0 ? [a,b] : [b,a];
      k.wall(xy(u+.28*side,v),xy(u+.28*side,w),77,227,buff,front.fins,3,11,true);
      if (detailed) {
        for (let j=1; j<3; j++) {
          const y = v+side*(.5+j*(b-a-1)/3);
          strip([u+.62*side,y-.49*side],[u+.62*side,y+.49*side],75,228,limestone);
        }
        for (let j=1; j<=11; j+=2) {
          const h=76+j*13.72;
          strip([u+.76*side,v],[u+.76*side,w],h,h+1.1,limestone);
        }
      }
    }
    for (const [a,b] of [[-62,-33],[-6,62]]) {
      const [v,w]=side===1?[a,b]:[b,a];
      k.wall(xy(21.6*side,v),xy(21.6*side,w),30,74,buff,front.fins,Math.round((b-a)/8),3,true);
    }
    // End wall openings, deep reveals in the crown, broad lower plinth.
    const y = side*72.4;
    k.wall(xy(19*side,y),xy(-19*side,y),77,227,buff,front.fins,4,11,true);
    k.wall(xy(17*side,y),xy(-17*side,y),25,75,buff,front.stone,4,3,false);
    for (const i of [-12,0,12]) strip([i+3.5*side,y],[i-3.5*side,y],231,243,reveal);
  }
  slab(26,28.25,11,9.5,75,227.6,buff,{ ...panes, bay: 10, floor: 13.7 });
  // The lower west building has two setbacks. Keep the illuminated bands
  // on the exposed perimeter, clear of the tower.
  block(ring([[-142,-87],[-43,-87],[-43,-66],[-31,-66],[-31,32],[-62,32],[-62,64],[-142,64]]),
    -4,89.7,0xadb7b7,{ ...panes,style: front.ribbon });
  slab(-84.8,-46.5,82.4,141,-4,105.5,0xd0c7b7,{ ...panes,style: front.ribbon });
  block(ring([[-126,-117],[-43,-117],[-43,-52],[-63,-52],[-63,24],[-126,24]]),
    105.5,112.4,limestone,solid(chalk));
  slab(-94,10,47,12,112.4,114,reveal,solid(0x686b68));
  // Four parallel low vaults, drawn from the cross sections.
  slab(76,-62.5,92,125,-4,48.5,buff,{ ...windows,roof: slate });
  slab(0,-99,53,54,-4,47.4,buff,windows);
  slab(85.5,-16,73,32,48.5,53.3,limestone,solid(0xc4bdb2));
  for (let i=0; i<4; i++) {
    const y=-39.5-23.1*i;
    const shell=0xa6b0ab;
    surface([[49,y-16.4,48.5],[122,y-16.4,48.5],[122,y-11,60],[49,y-11,60]],shell);
    surface([[49,y-11,60],[122,y-11,60],[122,y,62.5],[49,y,62.5]],shell);
    strip([122,y],[49,y],48.5,62.5,0x515b5b);
    for (const x of [49,122]) {
      const end=[[x,y-16.4,48.5],[x,y,48.5],[x,y,62.5],[x,y-11,60]];
      surface(x===49?end.reverse():end,shell);
    }
    tops.push([rect(85.5,y-8.2,73,16.4),62.5]);
  }
}

// E6DAH includes the arena and fitness center. Replace only the residence.
// The low round connector sits between two offset towers. The dark roof
// terraces and pale bands follow the leaf-off aerial.
function studentVillage(ctx) {
  const { block,k,detailed }=ctx;
  const { slab,xy,ring,strip,surface,trim }=site(ctx,-1030,-9325,-.154);
  const paving=0x4a5056;
  slab(-4,-2,90,57,-4,134.5,0xab9c8a,{ ...panes,roof: paving });
  block(k.round(...xy(-4,-2),21.4,12),134.5,147,limestone,solid(chalk));
  k.prism(k.round(...xy(-4,-2),16.5,12),147,147.5,paving,solid(paving));
  trim(-4,-2,28,10,147.5,148.3,limestone,chalk);
  for (const [x,y,top,mechanical] of [[-73,40,232,243],[65,-45,198.1,208.9]]) {
    const shell=ring([[-20,-86],[20,-86],[20,-71],[29,-71],[29,71],[20,71],
      [20,86],[-20,86],[-20,71],[-29,71],[-29,-71],[-20,-71]].map(([u,v]) => [x+u,y+v]));
    block(shell,-4,top,0x84635b,{ style: front.brick, floor: 11.1, bay: 9, roof: chalk });
    // Leave a two-foot parapet visible on all four sides of each terrace.
    for (const [w,a,b] of [[18,-84,-69],[27,-69,69],[18,69,84]]) {
      const z=top+.32;
      surface([[x-w,y+a,z],[x+w,y+a,z],[x+w,y+b,z],[x-w,y+b,z]],paving);
    }
    slab(x,y,33,134,top,mechanical,0xa6a5a0,solid(chalk));
    trim(x,y+36,29,49,mechanical,mechanical+.5,paving);
    for (const s of both) {
      // Three pale, glassy bays interrupt each long brick elevation.
      const u=x+s*29.5;
      for (const [v,w] of [[-59,21],[-8,13],[59,21]]) {
        k.wall(xy(u,y+v-w*s/2),xy(u,y+v+w*s/2),18,top-4,0xc4c5bd,
          front.ribbon,Math.round(w/5),Math.round((top-22)/11),true);
        if (detailed) strip([u,y+v-w*s/2],[u,y+v+w*s/2],top-4,top,limestone);
      }
      strip([x+20*s,y+86.4*s],[x-20*s,y+86.4*s],top-4,top,0x51423f);
    }
  }
  slab(-55.6,10.5,31,34,134.5,242.2,limestone,solid(paving));
  slab(47,-15.5,31,34,134.5,213.3,limestone,solid(paving));
  block(k.round(...xy(-55.6,10.5),8,8),242.2,251.2,0xacaeaa,solid(0x535a5b));
  block(k.round(...xy(-55.6,10.5),6,8),251.2,260.4,0x878981,solid(0x464946));
}

// The long river elevations bend twice. Three eaves and a pair of
// perpendicular end roofs preserve those turns in both detail settings.
function riverResidence(ctx,x,y,angle,hamilton) {
  const body=site(ctx,x,y,angle);
  const paint=hamilton?0x925947:0x8e5341;
  function dormers({ xy,surface }, count, v, eaves, spacing) {
    for (const s of both) for (let j=0; j<count; j++) {
      const u=(j-(count-1)/2)*spacing;
      const sill=v+eaves*s, back=sill-7.2*s;
      ctx.k.wall(xy(u+3*s,sill),xy(u-3*s,sill),45,51.5,chalk,front.stone,1,1,false);
      surface([[u+3.4*s,sill,51.5],[u-3.4*s,sill,51.5],
        [u-3.4*s,back,51.5],[u+3.4*s,back,51.5]],slate);
    }
  }
  body.slab(2,-3,120,36,-4,44.5,paint,windows);
  body.slab(2,-3,121,37,44.5,46,limestone,solid(slate));
  body.hip(2,-3,122,38,46,56.5,16,slate);
  if (ctx.detailed) dormers(body,6,-3,18,15);
  if (hamilton) {
    // The garden side's tall middle windows sit in pale arched recesses.
    body.slab(2,-20.5,75,3,-4,44.4,0xe3dcc1,solid(limestone));
    for (const u of [-28,-13,2,17,32]) {
      ctx.k.wall(body.xy(u-5,-22.35),body.xy(u+5,-22.35),11,27,limestone,front.fins,2,2,false);
      ctx.k.wall(body.xy(u-5,-22.35),body.xy(u+5,-22.35),31,44,limestone,front.stone,1,1,false);
      body.surface([[u-5,-22.35,27],[u,-22.35,29],[u,-22.35,30]],brick);
      body.surface([[u,-22.35,30],[u,-22.35,29],[u+5,-22.35,27]],brick);
    }
  }
  for (const s of both) {
    const wing=site(ctx,...body.xy(2+s*101,.3),angle+s*.096);
    wing.slab(0,0,91,29,-4,44,paint,windows);
    wing.slab(0,0,92,30,44,45.6,limestone,solid(slate));
    wing.hip(0,0,93,31,45.6,56.8,14,slate);
    wing.slab(s*35,-4,25,43,-4,45,paint,windows);
    wing.hip(s*35,-4,27,44,45,55.9,12.8,slate);
    if (ctx.detailed) dormers(wing,3,0,14.4,17);
  }
  const stacks=hamilton
    ? [[-107,2],[-73,-1],[-35,-13],[-12,-4],[22,-4],[41,-13],[78,-2],[112,0]]
    : [[-107,-1],[-74,-3],[-13,-4],[22,-4],[79,-1],[112,3]];
  for (const [u,v] of stacks) {
    const center=Math.abs(u)<45;
    body.slab(u,v,center?3.6:6,center?6.5:4.4,46,hamilton?64.4:63.9,paint,solid(0x6c6258));
  }
}

function mcarthur(ctx) {
  const { xy,slab,hip,strip,surface }=site(ctx,-2044,-3910,.12);
  // The same survey record includes McCollum. Leave its original shell
  // and the western courtyard in place.
  slab(33,0,47,129,-4,69.1,brick,windows);
  hip(33,0,49,130,69.1,87.2,22,slate);
  strip([56.8,-62],[56.8,62],63,66,limestone);
  if (ctx.detailed) for (const v of [-46,-28,-10,10,28,46]) {
    ctx.k.wall(xy(55.2,v-3.5),xy(55.2,v+3.5),70,76,chalk,front.stone,1,1,false);
    surface([[55.2,v-4,76],[55.2,v+4,76],[55.2,v,79]],chalk);
  }
  for (const s of both) {
    slab(-18,66*s,92,48,-4,68.5,brick,windows);
    slab(-18,66*s,93,49,68.5,70.9,limestone,solid(slate));
    hip(-18,66*s,94,50,70.9,88.4,24,slate);
    slab(-9,83*s,14,20,-4,71.9,0xc4c4b9,{ ...panes,style: front.ribbon });
    hip(-9,83*s,15,21,71.9,78.6,7,slate);
    slab(34,69*s,24,21,-4,73.4,0xc6c6bc,{ ...panes,style: front.ribbon });
    hip(34,69*s,25,22,73.4,76,9,slate);
    // White, pitched dormers above the window bays facing the river.
    if (ctx.detailed) for (const u of [-56,-43,-30,-19,5,17]) {
      const y=89*s;
      ctx.k.wall(xy(u+3*s,y),xy(u-3*s,y),71,76,chalk,front.stone,1,1,false);
      surface([[u+3.3*s,y,76],[u-3.3*s,y,76],[u,y,79]],chalk);
    }
    for (const [u,v,w] of [[-39,66,7],[3,54,8],[3,78,8],[32,39,17]]) {
      const h=s===1 && u===-39?98.2:97.9;
      slab(u,v*s,w,5,73,h,brick,solid(0x746559));
      if (ctx.detailed) strip([u+w/2*s,(v+2.78)*s],[u-w/2*s,(v+2.78)*s],94,95.8,limestone);
    }
  }
}

function tata(ctx) {
  const { block }=ctx;
  const { xy,slab,ring,surface }=site(ctx,-1860,-4150);
  const north=[[-34,170],[13,149],[0,111],[-5,59],[1,20],[14,-15],[-38,-20],
    [-46,2],[-55,60],[-54,93],[-48,129]];
  const east=[[80,-140],[47,-130],[24,-113],[-8,-76],[-25,-48],[30,-41],[63,-79],[99,-105]];
  const glass={ ...panes, style: front.blue, roof: chalk };
  // The lobby joins three separated wings. Its continuous glass exterior
  // follows the two measured arcs, which have different centers.
  block(ring([...north.slice(0,5),[18,-25],[63,-79],[99,-105],[80,-140],[54,-133],
    [31,-120],[37,-124],westWing[1],westWing[2],[-8,-76],[-32,-35],...north.slice(7)]),
    -4,46,0x7797a3,glass);
  for (const [wing,h] of [[north,88.9],[east,74.4],[westWing,68.7]]) {
    block(ring(wing),46,h,0xb79872,{ ...windows,style: front.stone,roof: chalk });
  }
  // Panoramic ribbon windows wrap the river end of the taller wing.
  for (const [a,b] of [[[-49,129],[-34.6,170.6]],[[-34.6,170.6],[13.6,149.3]],[[13.6,149.3],[.6,111]]]) {
    ctx.k.wall(xy(...b),xy(...a),36,81,0xc5a37a,front.ribbon,7,4,true);
  }
  slab(-18,109,18,16,88.9,89.6,0xd4d3c8,solid(0xb1b4af));
  // Lay thin panel fields on the measured roof planes, clear of parapets.
  for (const d of [0,20]) {
    const u=-48+d;
    for (const [a,b,v,w] of [[3,59,10,0],[62,101,0,3],[121,148,8,15]]) {
      surface([[u+v,a,89.3],[u+v+14,a,89.3],[u+w+14,b,89.3],[u+w,b,89.3]],0x4c5664);
    }
    const z=69.1,y=-141+d;
    surface([[-153,y,z],[-71,y+10,z],[-72,y+25,z],[-154,y+15,z]],0x505966);
  }
  surface([[11,-72,74.8],[56,-115,74.8],[77,-122,74.8],[20,-65,74.8]],0xb6b6b1);
}

function klarman(ctx) {
  const { block,detailed }=ctx;
  const { slab,ring,surface }=site(ctx,-2418,-4734,-.025);
  block(ring(klarmanBase),-4,45.9,brick,{ ...windows, floor: 17,roof: chalk });
  slab(-8,84,66,29,-4,49,0x72909a,{ ...panes,style: front.blue,roof: limestone });
  // IN624. Elliptical auditorium rises through a white rectangular roof.
  const oval=(w,d) => ring(Array.from({length:16},(_,i) => {
    const a=i*Math.PI/8;
    return [-1+w*Math.cos(a),1+d*Math.sin(a)];
  }));
  for (const [w,d,a,h,paint,roof] of [[56,84,16,61.7,limestone,chalk],
    [49,77,61.7,67.6,0x575c61,0x827f76],[35,63,67.6,77.4,limestone,chalk]]) {
    block(oval(w,d),a,h,paint,solid(roof));
  }
  for (const side of both) {
    for (const [v,w] of [[6,26],[18,26],[30,24],[42,18],[53,10]]) {
      const y=side*v;
      surface([[-w,y-4.6,77.8],[w,y-4.6,77.8],[w,y+4.6,77.8],[-w,y+4.6,77.8]],0x525a62);
    }
  }
  for (const [x,y,w,d] of [[-64,13,14,104],[77,-14,26,94],[78,53,33,24]]) {
    if (!detailed && x<0) continue;
    surface([[x-w/2,y-d/2,46.4],[x+w/2,y-d/2,46.4],[x+w/2,y+d/2,46.4],[x-w/2,y+d/2,46.4]],slate);
  }
}

function spangler(ctx) {
  const { block,k }=ctx;
  const { slab,hip,xy,strip }=site(ctx,-2733,-4664,-.14);
  slab(0,0,295,45,-4,50.7,brick,windows);
  hip(0,0,298,48,50.7,67.9,21,slate);
  // The measured central bay projects toward the court.
  slab(0,-23,98,7,-4,49.8,brick,{ ...windows,floor: 16 });
  strip([-49,-26.9],[49,-26.9],46,49.8,limestone);
  k.wall(xy(-24,-27),xy(24,-27),10,32,limestone,front.fins,5,1,false);
  // The brick and limestone ranges surround the south court. Each
  // octagonal well sits below the four slender stacks on the main roof.
  for (const s of both) {
    const u=s*118;
    slab(u,2,78,51,-4,52,brick,windows);
    hip(u,2,80,54,52,65.9,25,slate);
    slab(u,-61,57,105,-4,49.5,brick,windows);
    hip(u,-61,59,108,49.5,64.9,25,slate);
    slab(s*131,-108,116,44,-4,50,brick,windows);
    hip(s*131,-108,119,47,50,64.6,22,slate);
    strip([s*131-58,-130.4],[s*131+58,-130.4],46,50,limestone);
    strip([s*131-58,-130.4],[s*131+58,-130.4],14,16,limestone);
    slab(u,29,44,15,-4,54.7,limestone,windows);
    strip([u-36,-23.9],[u+36,-23.9],46.7,50.5,limestone);
    const well=k.round(...xy(u,2+s*3),12.5,8);
    block(well,60,73.5,limestone,solid(0x414749));
    slab(u,2+s*3,9,9,73.5,74,0x768086,solid(0x9aa3a3));
    for (const x of [49,75]) slab(s*x,2*s,5,14,61,81.5,brick,solid(0x746459));
  }
}

export function campuses(ctx) {
  schoolOfLaw(ctx);
  studentVillage(ctx);
  riverResidence(ctx,-3017,-3721,-.475,true);
  riverResidence(ctx,-2552,-3842,-.045,false);
  mcarthur(ctx);
  tata(ctx);
  klarman(ctx);
  spangler(ctx);
}
