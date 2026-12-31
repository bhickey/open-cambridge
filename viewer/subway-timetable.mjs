// MBTA schedule playback uses the published service day, including 24:xx
// and 25:xx calls. The page can be open in any time zone.
import { instants, localFields } from "./sky-clock.mjs";

const dayMs = 86400000;
const serviceDay = day => new Date(day).toISOString().slice(0, 10);

// GTFS defines this origin as local noon minus twelve hours. Midnight
// on a day when the offset changes can be an hour away from that.
export function serviceEpoch(day) {
  return instants(day, "12:00")[0] - dayMs / 2;
}

export function destinations(data, station) {
  const next = new Set();
  for (const pattern of data.patterns) {
    const at = pattern.stops.findIndex(id => data.platforms[id].station === station);
    if (at < 0 || pattern.pickup[at] !== "0") continue;
    for (let i = at + 1; i < pattern.stops.length; i++)
      if (pattern.dropoff[i] === "0") next.add(data.platforms[pattern.stops[i]].station);
  }
  return Array.from(next);
}

export function nearestStation(data, x, y) {
  let station, best = Infinity;
  for (const [id, { point, entrances }] of Object.entries(data.stations)) {
    for (const [e, n] of [point, ...Object.values(entrances)]) {
      const d = Math.hypot(x - e, y - n);
      if (d < best) { best = d; station = id; }
    }
  }
  return station;
}

// Match both platforms on the same trip. The headsign is the MBTA's
// destination, which can be beyond the end of the illustrated stretch.
export function departures(data, from, to, when, limit = 6) {
  if (!Number.isFinite(when) || !(limit > 0) || !data.stations[from] || !data.stations[to]) return [];
  const choices = data.patterns.map(p => {
    const stops = p.stops.map(id => data.platforms[id].station);
    const a = stops.indexOf(from), b = stops.indexOf(to);
    if (a < 0 || b <= a || p.pickup[a] !== "0" || p.dropoff[b] !== "0") return null;
    return { a, b };
  });
  const start = Date.parse(localFields(when).day);
  const results = [];
  for (let shift = -1; shift <= 1; shift++) {
    const day = serviceDay(start + shift * dayMs);
    if (!data.calendar[day]?.length) continue;
    const epoch = serviceEpoch(day);
    for (const service of data.calendar[day]) {
      for (const [tripId, key, first, timing] of data.services[service]) {
        if (!choices[key]) continue;
        const { a, b } = choices[key], offsets = data.offsets[timing];
        const base = epoch + first * 1000, departure = base + offsets[2 * a + 1] * 1000;
        if (departure < when || departure >= when + dayMs) continue;
        results.push({ day, tripId, pattern: data.patterns[key], base, offsets, a, b,
          departure, arrival: base + offsets[2 * b] * 1000 });
      }
    }
  }
  results.sort((a, b) => a.departure - b.departure || a.tripId.localeCompare(b.tripId));
  return results.slice(0, limit).map(({ day, tripId, pattern, base, offsets, a, b, departure, arrival }) => ({
    day, tripId, departure, arrival, route: pattern.route, headsign: pattern.headsign,
    direction: pattern.direction, shape: pattern.shape,
    calls: pattern.stops.map((platform, i) => {
      const { station, point } = data.platforms[platform];
      return { platform, station, name: data.stations[station].name, point,
        arrival: base + offsets[2 * i] * 1000, departure: base + offsets[2 * i + 1] * 1000,
        dropoff: pattern.dropoff[i] === "0", timepoint: pattern.timepoint[i] === "1" };
    }).slice(a, b + 1),
  }));
}

// Interpolate only *between* published times. Ease from and into rest
// over at most 15 seconds at either end. No extra station dwell is added.
export function rideProgress(run, when) {
  const { calls } = run;
  if (when < run.departure) return { phase: "waiting", index: 0, fraction: 0 };
  for (let i = 0; i < calls.length - 1; i++) {
    const start = calls[i].departure, end = calls[i + 1].arrival;
    if (when <= start) return { phase: "station", index: i, fraction: 0 };
    if (when >= end) continue;
    const time = when - start, duration = end - start, ramp = Math.min(15000, duration / 4);
    const eased = t => t < ramp ? t * t / (2 * ramp) : t - ramp / 2;
    const fraction = time <= duration / 2 ? eased(time) / (duration - ramp)
      : 1 - eased(duration - time) / (duration - ramp);
    return { phase: "moving", index: i, fraction };
  }
  return { phase: "arrived", index: calls.length - 1, fraction: 0 };
}
