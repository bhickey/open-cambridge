// Use the same connected streets as Walk's turns. A line crossing by itself
// does not make a junction, for example where a road passes over another.
export function nearbyJunction(nav, position, street, maxDistance) {
  let nearest = null;
  for (const dir of [1, -1]) {
    const branches = nav.junctions({ ...position, dir }, { maxAhead: maxDistance });
    for (const turns of branches) {
      const other = turns.filter((turn) => turn.name && turn.name !== street);
      const turn = other.find((option) => option.major) ?? other[0];
      if (!turn) continue;
      if (!nearest || turn.distance < nearest.distance) nearest = turn;
      break;
    }
  }
  if (!nearest) return null;
  const { x, y } = nav.sample(nearest.pos);
  return { name: nearest.name, x, y };
}
