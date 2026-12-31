# Scheduled subway service in Walk

The [timetable](../data/subway-timetable.json) describes scheduled MBTA service on three stretches.

| Line | Modeled calls, in either direction |
| --- | --- |
| Red | Alewife · Davis · Porter · Harvard · Central · Kendall/MIT · Charles/MGH |
| Green D | Union Square · Lechmere · Science Park/West End |
| Green E | East Somerville · Lechmere · Science Park/West End, with some trips from Union Square |

The train's headsign can be farther along the route. A Braintree train, for example, reaches the end of this illustration at Charles/MGH. Longfellow Bridge is part of the Red Line ride between Kendall/MIT and Charles/MGH.

## Source and limits

Data provided by the Massachusetts Bay Transportation Authority (MBTA). The [GTFS schedule](https://cdn.mbta.com/MBTA_GTFS.zip) is Winter 2027, stamped December 28, 2026, version D. It covers December 21, 2026 through April 3, 2027. The [feed archive](https://cdn.mbta.com/archive/archived_feeds.txt) lists dated versions. The current download changes.

The snapshot has 104 service dates, 7,726 distinct trip records and 40,410 calls at 21 platforms in 11 stations. Applying the calendar gives 102,112 dated trips. Trips serving fewer than two stops in the illustrated stretch are omitted. Stop times in this part of the feed are approximate, with identical arrival and departure times. The viewer estimates the motion between them. The MBTA's live vehicle positions and predictions remain separate. Use [MBTA trip planning](https://www.mbta.com/trip-planner) for travel.

The builder selects active service IDs using both calendar tables, including holiday exceptions. It preserves trip identity, headsign, route, direction, platform order, boarding and exit restrictions, and each timepoint flag. Two trains with the same listed time stay distinct. Each trip is stored once per service ID, with seconds from the start of its GTFS service day and a shared table of arrival and departure offsets. [GTFS defines this start](https://gtfs.org/documentation/schedule/reference/#field-types) as noon minus 12 hours in the agency time zone. A trip at 25:05 runs after midnight on the following civil date. A departure search checks adjacent service dates in Cambridge time.

GTFS coordinates are converted to local US survey feet with [the service shape projection](shapes.py). The builder keeps the portion of each shape near these stops, with space at either end for the train where available, and simplifies to a two-foot tolerance. The shapes describe service alignments. They do not survey individual rails, door locations or platform elevations. The [grade and stair-count estimates](README.md#in-3d-and-underground) come from a separate layer.

## Rebuild offline

Download the feed separately and keep the ZIP outside the repository. The SHA-256 of this edition is `a21264e080294e9515cc8ef5a1953a3534eec7c5cae65d8843ea6f27c379efde`. From the repository root run

```sh
python3 -m layers.subway /path/to/MBTA_GTFS.zip --write data/subway-timetable.json
python3 -m unittest layers.test_subway
python3 layers/check.py
node --test viewer/subway-timetable.test.mjs
```

For a later edition, check the service dates, pattern coverage, platform coordinates and example trip times against the new source before updating the snapshot tests.
