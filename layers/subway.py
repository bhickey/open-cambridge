"""Compile scheduled MBTA Red and Green Line rides across Cambridge from a local GTFS ZIP."""
import argparse
from collections import defaultdict
from datetime import date, timedelta
from hashlib import sha256
import json
from pathlib import Path
from zipfile import ZipFile

from layers.mbta import by_id, feed_date, records
from layers.shapes import cumulative, local, services_on, simplify, snap

RED = {"place-alfcl", "place-davis", "place-portr", "place-harsq", "place-cntsq", "place-knncl", "place-chmnl"}
GREEN = {"place-unsqu", "place-esomr", "place-lech", "place-spmnl"}
ROUTES = {"Red": RED, "Green-D": GREEN, "Green-E": GREEN}
ZONE = "America/New_York"


def seconds(value):
    h, m, s = map(int, value.split(":"))
    if not 0 <= h < 48 or not 0 <= m < 60 or not 0 <= s < 60:
        raise ValueError(f"Invalid service time {value!r}")
    return 3600 * h + 60 * m + s


def point(row, prefix="stop"):
    x, y = local(float(row[prefix + "_lon"]), float(row[prefix + "_lat"]))
    return [round(x, 1), round(y, 1)]


def track(rows, platforms):
    """Keep the scheduled stretch, plus the neighboring vertices and room for the whole train."""
    line = [point(r, "shape_pt") for r in sorted(rows, key=lambda r: int(r["shape_pt_sequence"]))]
    if len(line) < 2:
        raise ValueError("Missing rail alignment")
    cum = cumulative(line)
    ds = []
    for stop in platforms:
        d, gap = snap(line, cum, stop)
        if gap > 140 or (ds and d <= ds[-1]):
            raise ValueError(f"Off-route or unordered platform ({gap:.0f} ft)")
        ds.append(d)
    start = max(i for i, d in enumerate(cum) if d <= max(0, ds[0] - 500))
    end = next(i for i, d in enumerate(cum) if d >= min(cum[-1], ds[-1] + 500))
    return simplify(line[start:end + 1], 2)


def build(path):
    with path.open("rb") as source:
        digest = sha256(source.read()).hexdigest()
    with ZipFile(path) as z:
        (info,) = records(z, "feed_info")
        if info["feed_id"] != "mbta-ma-us" or {a["agency_timezone"] for a in records(z, "agency")} != {ZONE}:
            raise ValueError("Expected an MBTA schedule with Eastern service dates")
        first, last = (date.fromisoformat(feed_date(info[f"feed_{k}_date"])) for k in ("start", "end"))
        if last < first:
            raise ValueError("Invalid feed dates")
        days = [first + timedelta(days=i) for i in range((last - first).days + 1)]
        calendar = {d.isoformat(): services_on(z, d) for d in days}
        active = set.union(*calendar.values())
        trips = by_id((r for r in records(z, "trips") if r["route_id"] in ROUTES
                       and r["service_id"] in active), "trip_id")
        if "frequencies.txt" in z.namelist() and any(r["trip_id"] in trips for r in records(z, "frequencies")):
            raise ValueError("Expected exact scheduled trips, found frequency-based service")
        stops = by_id(records(z, "stops"), "stop_id")
        visits = defaultdict(list)
        for r in records(z, "stop_times"):
            if r["trip_id"] in trips:
                visits[r["trip_id"]].append(r)
        needed = {t["shape_id"] for t in trips.values()}
        shapes = defaultdict(list)
        for r in records(z, "shapes"):
            if r["shape_id"] in needed:
                shapes[r["shape_id"]].append(r)

    stations, platforms, paths, services = {}, {}, {}, defaultdict(list)
    patterns, offsets = [], []
    for key, t in sorted(trips.items()):
        if key not in visits:
            raise ValueError(f"Missing stop times for {key}")
        route, shape = t["route_id"], t["shape_id"]
        rows = sorted(visits[key], key=lambda r: int(r["stop_sequence"]))
        ids = [i for i, r in enumerate(rows) if stops[r["stop_id"]]["parent_station"] in ROUTES[route]]
        if len(ids) < 2:
            continue
        if ids != list(range(ids[0], ids[-1] + 1)):
            raise ValueError(f"Cannot omit an intermediate stop on trip {key}")
        calls = [rows[i] for i in ids]
        stops_here = [r["stop_id"] for r in calls]
        times = [seconds(r[k]) for r in calls for k in ("arrival_time", "departure_time")]
        if any(b < a or (i % 2 and a == b) for i, (a, b) in enumerate(zip(times, times[1:]))):
            raise ValueError(f"Invalid running times on trip {key}")
        if any(r.get("stop_headsign") for r in calls):
            raise ValueError(f"Destination changes during trip {key}")
        for sid in stops_here:
            stop = stops[sid]
            parent = stop["parent_station"]
            platforms[sid] = {"station": parent, "point": point(stop), "label": stop.get("platform_name", "")}
            if parent not in stations:
                station = stops[parent]
                entrances = {s["stop_id"]: point(s) for s in stops.values()
                             if s["location_type"] == "2" and s["parent_station"] == parent and s["stop_lat"]}
                stations[parent] = {"name": station["stop_name"], "point": point(station), "entrances": entrances}
        pattern = {"route": route, "direction": int(t["direction_id"]), "headsign": t["trip_headsign"],
                   "shape": shape, "stops": stops_here,
                   "pickup": "".join(r.get("pickup_type") or "0" for r in calls),
                   "dropoff": "".join(r.get("drop_off_type") or "0" for r in calls),
                   "timepoint": "".join(r.get("timepoint") or "1" for r in calls)}
        if pattern not in patterns:
            paths[shape] = track(shapes[shape], [platforms[s]["point"] for s in stops_here])
            patterns.append(pattern)
        elapsed = [t - times[0] for t in times]
        if elapsed not in offsets:
            offsets.append(elapsed)
        services[t["service_id"]].append([key, patterns.index(pattern), times[0], offsets.index(elapsed)])
    if not services:
        raise ValueError("No scheduled Cambridge subway service")
    return {
        "schema_version": 1, "layer": "scheduled-service", "timezone": ZONE,
        "feed": {"url": "https://cdn.mbta.com/MBTA_GTFS.zip", "feed_id": info["feed_id"],
                 "feed_version": info["feed_version"], "sha256": digest,
                 "start": first.isoformat(), "end": last.isoformat()},
        "grid": {"crs": "EPSG:2249", "unit": "US survey foot", "origin_east_north": [761000, 2963000],
                 "order": ["east", "north"], "precision_ft": 0.1},
        "meaning": "MBTA scheduled times, not predictions. Times are seconds from GTFS service-day origin. "
                   "Each trip stores [trip_id, pattern index, first arrival, offsets index]. "
                   "Offsets alternate arrival and departure at each stop. Paths are schematic.",
        "stations": stations, "platforms": platforms, "paths": paths, "patterns": patterns, "offsets": offsets,
        "calendar": {day: sorted(keys & services.keys()) for day, keys in calendar.items()},
        "services": {k: sorted(trips, key=lambda t: (t[2], t[0])) for k, trips in services.items()},
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("feed", type=Path, help="Local MBTA_GTFS.zip")
    parser.add_argument("--write", type=Path, help="Destination JSON file")
    args = parser.parse_args()
    data = build(args.feed)
    print(data["feed"]["feed_version"], data["feed"]["sha256"])
    print(len(data["calendar"]), "days,", len(data["stations"]), "stations,",
          sum(map(len, data["services"].values())), "trips")
    if args.write:
        args.write.write_text(json.dumps(data, sort_keys=True, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
