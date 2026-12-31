// The four high corners of E-3 CAM_KGD4R-88F5E-DEZ4E, in the
// waterfront's tenths of a foot. Do not cap a replacement survey.
const deck = [
  [-24468.8, -27807.8],
  [-24304.2, -28069.3],
  [-24204.0, -27641.1],
  [-24039.4, -27902.6],
];
export function hasEliotDeck(record) {
  if (record?.[0] !== 16957 || record[7] !== "437-13") return false;
  const xyz = record[5];
  if (!xyz) return false;
  const corners = new Set();
  for (let i = 0; i < xyz.length; i += 3) {
    if (xyz[i + 2] < 851) continue;
    const corner = deck.findIndex(([x, y]) => Math.hypot(x - xyz[i], y - xyz[i + 1]) < .3);
    if (corner === -1 || xyz[i + 2] > 851.6) return false;
    corners.add(corner);
  }
  return corners.size === 4;
}

// An illustration above the surveyed brick shaft. Heights are relative
// to the waterfront mesh base. See walk/memorial-waterfront.md.
export function drawEliotClock({ face, box }) {
  const ivory = 0xf3efdf, white = 0xfffbed, stone = 0xd3cfc0, shade = 0xa7a59a;
  const gilt = 0xe7ae36, bronze = 0x333b3b, copper = 0x29816c;
  const turns = [
    (x, z, h) => [x, z, h],
    (x, z, h) => [-z, x, h],
    (x, z, h) => [-x, -z, h],
    (x, z, h) => [z, -x, h],
  ];

  // Revolved profiles for the column shafts, urns, drum and copper roof.
  function turn([x, z], n, profile, color) {
    const point = (i, [r, h]) => {
      const a = (i * 2 * Math.PI) / n;
      return [x + r * Math.cos(a), z + r * Math.sin(a), h];
    };
    for (let j = 1; j < profile.length; j++) {
      const lo = profile[j - 1], hi = profile[j];
      for (let i = 0; i < n; i++)
        face(point(i, lo), point(i + 1, lo), point(i + 1, hi), hi[0] ? point(i, hi) : null, hi[2] ?? color);
    }
  }

  // Square cornice covers the model top at 85.13. Leave the balustrade
  // open, with the zinc deck visible between its rails from the air.
  for (const [h, width, rise, color] of [
    [64.7, 32.1, .85, stone],
    [65.55, 32.8, .44, white],
    [83.5, 32.1, .8, stone],
    [84.3, 33.0, .78, ivory],
    [85.08, 34.5, .6, white],
    [85.68, 32.5, .58, stone],
    [86.26, 30.4, .15, 0x777c75],
  ]) box(0, 0, h, width, width, rise, color);

  // The upper stage has four broad arched openings and narrower canted
  // corner faces. Each horizontal molding follows the same broken plan.
  function course(h, top, size, inset, color, cap = false) {
    for (const q of turns) {
      const edge = [[-inset, size], [inset, size], [size, inset]];
      for (let i = 0; i < 2; i++) {
        const a = edge[i], b = edge[i + 1];
        face(q(...a, h), q(...b, h), q(...b, top), q(...a, top), color);
        if (cap) face(q(...a, top), q(...b, top), [0, 0, top], null, color);
      }
    }
  }
  course(86.35, 96.2, 10.35, 5.8, ivory);
  course(96.2, 96.65, 10.8, 6.1, shade, true);
  course(96.65, 97.04, 11.25, 6.3, white, true);
  course(97.04, 98, 10.2, 5.65, stone, true);
  course(116.95, 118.35, 10.8, 6.1, ivory);
  course(118.35, 118.75, 11.15, 6.3, shade);
  course(118.75, 119.25, 11.65, 6.45, white, true);
  course(119.25, 119.48, 10.9, 6.2, stone, true);

  for (const [side, q] of turns.entries()) {
    const block = (x, z, h, width, depth, rise, color) => {
      const [a, b] = q(width, depth, 0);
      box(...q(x, z, h), Math.abs(a), Math.abs(b), rise, color);
    };
    const panel = (x, z, h, width, rise, color) => {
      const left = x - width / 2, right = x + width / 2;
      face(q(left, z, h), q(right, z, h), q(right, z, h + rise), q(left, z, h + rise), color);
    };
    block(14.48, 14.48, 65.96, 3.05, 3.05, 17.69, stone);
    block(14.48, 14.48, 82.78, 3.55, 3.55, .74, white);

    // Two 76.5 ft chimneys stand immediately in front of the end
    // walls. Keep both stacks and face the dials toward the courts.
    if (side % 2) {
      // Retain the course's ivory dial and dark hands. Give the gold
      // surround a real edge where it projects from the brick.
      const disk = (t, r, d) => q(r * Math.cos(t), d, 74.55 + r * Math.sin(t));
      for (let i = 0; i < 36; i++) {
        const a = i * Math.PI / 18, b = (i + 1) * Math.PI / 18;
        face(disk(a, 6, 15.29), disk(b, 6, 15.29), disk(b, 6, 16.12), disk(a, 6, 16.12), stone);
        face(disk(a, 6, 16.12), disk(b, 6, 16.12), disk(b, 5.32, 16.26), disk(a, 5.32, 16.26), gilt);
        face(disk(a, 5.32, 16.26), disk(b, 5.32, 16.26), q(0, 16.26, 74.55), null, white);
        if (!(i % 3)) {
          const r = i % 9 ? 4 : 3.7;
          face(disk(a - .042, r, 16.36), disk(a + .042, r, 16.36),
            disk(a + .042, 5, 16.36), disk(a - .042, 5, 16.36), bronze);
        }
      }
      for (const [a, r] of [[.525, 4.12], [2.53, 3.1]])
        face(disk(a - 2.4, .48, 16.41), disk(a + 2.4, .48, 16.41),
          disk(a + .043, r, 16.41), disk(a - .043, r, 16.41), bronze);
      panel(0, 16.48, 74.28, .54, .54, gilt);
    } else {
      // Frame a recessed panel of the original brick.
      for (const x of [-7.4, 7.4]) block(x, 15.79, 68.2, .54, .74, 12.85, stone);
      for (const h of [67.65, 81.05]) block(0, 15.79, h, 15.4, .84, .55, ivory);
    }

    // Lower urns and open balcony. A second balustrade spans each arch.
    block(14.8, 14.8, 86.24, 2.45, 2.45, 3.88, ivory);
    block(14.8, 14.8, 90.12, 2.95, 2.95, .45, white);
    turn(q(14.8, 14.8, 0), 6, [[.76, 90.57], [.42, 91.35], [1.02, 91.87],
      [1.13, 93.21], [1.44, 93.36, stone], [1.44, 93.68], [.29, 94.45], [.41, 94.99], [0, 95.48]], white);
    for (const [n, width, depth, h, rise] of [[16, 28, 14.84, 86.26, 3.18], [6, 7.3, 9.83, 98, 2.23]]) {
      block(0, depth, h, width, .88, .36, stone);
      block(0, depth, h + rise, width, .93, .44, white);
      for (let i = 0; i < n; i++)
        block(width * ((i + .5) / n - .5), depth, h + .34, .45, .45, rise - .32, ivory);
    }
    panel(0, 10.39, 92.07, 7.7, 2.78, shade);
    panel(0, 10.44, 92.18, 7.4, 2.46, stone);

    // Recessed barrel vault, with the intrados visible from below.
    for (const sign of [-1, 1]) {
      const rear = h => q(0, 6.16, h), edge = h => q(3.65 * sign, 6.9, h);
      face(edge(98), rear(98), rear(104.25), edge(104.25), 0xaaa99f);
      face(edge(104.25), rear(104.25), rear(117), edge(117), 0x454e57);
    }
    for (const sign of [-1, 1]) {
      panel(sign * 4.65, 10.2, 98, 2, 19, ivory);
      const x = 3.65 * sign;
      face(q(x, 10.2, 98), q(x, 6.9, 98), q(x, 6.9, 111.6), q(x, 10.2, 111.6), stone);
      block(4.68 * sign, 10.23, 111.12, 2.36, .68, .44, white);
    }
    face(q(5.65, 10.2, 98), q(10.2, 5.65, 98), q(10.2, 5.65, 117), q(5.65, 10.2, 117), ivory);
    const arch = (i, r, depth) => {
      const a = i * Math.PI / 12;
      return q(r * Math.cos(a), depth, 111.6 + r * Math.sin(a));
    };
    for (let i = 0; i < 12; i++) {
      const a = arch(i, 3.65, 10.2), b = arch(i + 1, 3.65, 10.2);
      face(a, b, [b[0], b[1], 117], [a[0], a[1], 117], ivory);
      const rear = j => arch(j, 3.65, 6.16 + .74 * Math.abs(Math.cos(j * Math.PI / 12)));
      face(a, b, rear(i + 1), rear(i), shade);
      const c = arch(i + 1, 4.21, 10.55), d = arch(i, 4.21, 10.55);
      face(a, b, c, d, white);
      face(d, c, arch(i + 1, 4.48, 10.2), arch(i, 4.48, 10.2), shade);
    }
    block(0, 10.47, 115.07, .87, .68, 1.5, white);
    for (let i = -4; i <= 4; i++) block(i * 1.32, 11.1, 118.28, .41, .7, .53, ivory);

    for (const [x, z] of [[6.75, 9.76], [9.76, 6.75]]) {
      turn(q(x, z, 0), 8, [[1.21, 97.98], [.91, 98.53], [.82, 114.8],
        [1.14, 115.08, stone], [1.29, 116.52], [1.3, 116.96]], white);
      block(x, z, 116.68, 2.5, 2.5, .52, stone);
      turn(q(x, z, 0), 6, [[.83, 119.48], [.4, 120.24], [.92, 120.87], [.9, 121.71],
        [1.12, 121.89, stone], [1.12, 122.11], [.36, 122.47], [0, 123.68]], ivory);
    }
  }

  turn([0, 0], 24, [[8.83, 119.48], [8.83, 123.81], [9.34, 124.12, stone],
    [9.34, 124.62], [8.52, 125.18]], ivory);
  turn([0, 0], 24, [[8.52, 125.18], [8.14, 127.52], [7.05, 129.6],
    [5.28, 131.3], [3.12, 132.49], [1.21, 133.02]], copper);
  turn([0, 0], 10, [[1.36, 132.95], [.39, 134.77], [.96, 135.24],
    [1.16, 136.01], [.96, 136.74], [.39, 137.27], [.13, 137.79], [.13, 144.6], [0, 144.8]], gilt);
  box(0, 0, 140.57, 6.51, .25, .31, gilt);
  face([3.1, 0, 139.93], [4.75, 0, 140.73], [3.1, 0, 141.52], null, gilt);
  face([-3.1, 0, 140.22], [-4.44, 0, 139.82], [-4.44, 0, 141.62], [-3.1, 0, 141.22], gilt);
}
