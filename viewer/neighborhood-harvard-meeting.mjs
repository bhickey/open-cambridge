// Longfellow Park and the church grounds farther west on Brattle.
// The Cambridge inventory puts the church and parish hall on one mesh.
import {
  at, centres, offset, layout, panel, light, ledge, pediment, cornice, limestone, white, granite, slate,
} from "./neighborhood-harvard-joinery.mjs";
import { longfellowMeetinghouse, drawLongfellowMeetinghouse } from "./neighborhood-harvard-lds.mjs";
import { trinity, drawTrinity } from "./neighborhood-harvard-trinity.mjs";

export const meeting = {
  8273: longfellowMeetinghouse,
  9157: trinity,
  16766: {
    id: "999-4983",
    name: "Friends covered link",
    tone: 0x874837,
    kind: "brick",
    use: "civic",
    bearing: 109.01,
    frontWidth: 15.65,
    blank: true,
    roof: slate,
    floors: 1,
    dependsOn: 16767,
    sourceHeight: 41.5,
    height: 9.85,
    ring: "[[[-41359,-7464,-41379,-7524,-41430,-7672,-41443,-7711,-41564,-7669,-41558,-7652,-41552,-7633,-41546,-7614,-41497,-7473,-41480,-7421]]]",
  },
  16767: {
    id: "305-28",
    name: "Friends Meeting House",
    sourceHeight: 41.5,
    sourcePeak: 36.771,
    sourceDate: "2010-04-14",
    ring: "[[[-41359,-7464,-41480,-7421,-41561,-7393,-41574,-7389,-41522,-7240,-41507,-7196,-41410,-6912,-41379,-6830,-41048,-6945,-41190,-7361,-41102,-7391,-41112,-7419,-41125,-7458,-41150,-7531,-41172,-7523,-41238,-7503,-41259,-7500]]]",
    tone: 0x894d38,
    kind: "brick",
    use: "civic",
    bearing: 109,
    frontWidth: 58.74,
    blank: true,
    upper: true,
    section: true,
    roof: 0x4e5150,
    floors: 1,
  },
  8235: {
    id: "305-8",
    name: "Friends Center",
    tone: 0x8b4b37,
    kind: "brick",
    use: "civic",
    bearing: 108.63,
    frontWidth: 30.43,
    blank: true,
    upper: true,
    section: true,
    roof: slate,
    floors: 2,
  },
};

function friends(f, p) {
  const { w, h } = f,
    x = w / 2;
  if (f.base) {
    if (at(f, 199) && w > 13)
      for (const a of centres(2, x, 4.731)) light(f, p, a, 2.286, 3.401, 4.588, white, 3, 4);
    return;
  }
  if (h > 30) {
    f.kind = "brick";
    f.tone = 0x854735;
    ledge(p, x, h - 0.536, w + 0.392, 0.483, 0x703a2b);
    return;
  }
  panel(p, x, -1.689, 0.065, w, 3.373, granite);
  const end = at(f, 19) || at(f, 199);
  if (!end) cornice(f, p, h, white, limestone, 0.639);
  if (w > 39) {
    const count = f.front ? 6 : 5;
    for (const a of centres(count, x, w / (count + 0.373))) {
      light(f, p, a, 3.136, 4.449, 9.622, white, 3, 6, 1);
    }
  } else if (w > 8.3) {
    if (w > 14) for (const a of centres(2, x, 6.325)) light(f, p, a, 3.54, 3.762, 7.731, white, 3, 5);
    else light(f, p, x, 3.476, 3.81, 7.262, white, 3, 5);
  }
}
function center(f, p) {
  const { w, h } = f,
    x = w / 2;
  if (f.base) return;
  if (w < 5.3 || h < 8) return;
  const tall = h > 19;
  const n = layout(w, 10.251);
  panel(p, x, -1.367, 0.062, w, 3.006, granite);
  cornice(f, p, h, white, limestone, 0.699);
  for (const a of centres(n, x, w / n)) {
    for (const y of tall ? [3.69, 14.621] : [3.498]) {
      light(f, p, a, y, 3.633, tall ? 6.376 : 6.059, white, 3, 4);
    }
  }
  if (f.front) {
    const dormer = offset(p, 15.114, 25.781, -1.883);
    light(f, dormer, 0, 0.34, 2.984, 4.122, white, 3, 4);
    pediment(dormer, f, 0, 4.822, 4.17, 1.478, 0.368, white, limestone);
  }
}
// Row 16767's earlier mesh models this full connector, while 16766
// extrudes the shared parcel peak through it. Keep the latter within the
// older shell and paint the east face of the same covered passage.
function passage(f, p) {
  if (!f.front) return;
  const q = offset(p, 8.482, 0.247, 1.034);
  panel(q, 0, 0.095, 0.048, 25.945, 9.753, 0x49372b);
  for (const a of centres(3, 0, 8.33)) light(f, q, a, 0.976, 7.176, 7.846, 0x493d31, 3, 4);
  for (const a of centres(4, 0, 8.387)) q.box(a, -0.32, 0.191, 0.564, 10.211, 0.601, white);
  q.box(0, 9.623, 0.229, 26.193, 0.957, 0.91, white);
}
export function drawMeeting(f, p) {
  switch (f.row) {
    case 8273:
      return drawLongfellowMeetinghouse(f, p);
    case 9157:
      drawTrinity(f, p);
      break;
    case 16766:
      passage(f, p);
      break;
    case 16767:
      friends(f, p);
      break;
    case 8235:
      center(f, p);
      break;
    default:
      return false;
  }
  return true;
}
