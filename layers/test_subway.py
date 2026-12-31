"""Schedule tests use a small invented GTFS feed, with no downloads."""
from pathlib import Path
import tempfile
import unittest
from zipfile import ZipFile

from layers import subway


def feed(root, **changes):
    tables = {
        "feed_info": "feed_id,feed_version,feed_start_date,feed_end_date\nmbta-ma-us,Trial,20270104,20270106",
        "agency": "agency_timezone\nAmerica/New_York",
        "calendar": "service_id,monday,tuesday,wednesday,thursday,friday,saturday,sunday,start_date,end_date\n"
                    "weekday,1,1,1,1,1,0,0,20270104,20270106",
        "calendar_dates": "service_id,date,exception_type\nweekday,20270105,2\nspecial,20270105,1",
        "stops": "stop_id,stop_name,stop_lat,stop_lon,location_type,parent_station\n"
                 "place-alfcl,Alpha,42.36,-71.1,1,\nplace-davis,Beta,42.36,-71.09,1,\n"
                 "A,Alpha,42.36,-71.1,0,place-alfcl\nB,Beta,42.36,-71.09,0,place-davis\n"
                 "Door,North,42.36,-71.101,2,place-alfcl",
        "trips": "route_id,service_id,trip_id,trip_headsign,direction_id,shape_id\n"
                 "Red,weekday,regular,Braintree,0,line\nRed,special,late,Ashmont,0,line\n"
                 "Red,never,inactive,Unused,0,other",
        "shapes": "shape_id,shape_pt_sequence,shape_pt_lat,shape_pt_lon\nline,8,42.36,-71.09\nline,2,42.36,-71.1",
        "stop_times": "trip_id,stop_id,stop_sequence,arrival_time,departure_time,pickup_type,drop_off_type,timepoint\n"
                      "regular,B,5,07:02:10,07:02:10,1,0,0\nregular,A,1,07:00:00,07:00:10,0,1,1\n"
                      "late,A,1,25:00:00,25:00:10,0,1,1\nlate,B,2,25:02:10,25:02:10,1,0,0",
    }
    path = Path(root) / "test.zip"
    with ZipFile(path, "w") as z:
        for name, text in (tables | changes).items():
            z.writestr(name + ".txt", text + "\n")
    return path


class ScheduleTests(unittest.TestCase):
    def test_agency_calendar_exceptions_and_trip_identity(self):
        with tempfile.TemporaryDirectory() as tmp:
            q = subway.build(feed(tmp))
        self.assertEqual(q["calendar"], {"2027-01-04": ["weekday"], "2027-01-05": ["special"],
                                         "2027-01-06": ["weekday"]})
        self.assertEqual(set(q["services"]), {"weekday", "special"})
        trip, k, departure, offsets = q["services"]["special"][0]
        self.assertEqual((trip, departure, q["offsets"][offsets]), ("late", 90000, [0, 10, 130, 130]))
        p = q["patterns"][k]
        self.assertEqual((p["stops"], p["pickup"], p["dropoff"], p["timepoint"]), (["A", "B"], "01", "10", "10"))
        self.assertEqual(q["paths"]["line"][0], q["platforms"]["A"]["point"])
        self.assertIn("Door", q["stations"]["place-alfcl"]["entrances"])

    def test_reject_wrong_zone_missing_route_or_unscheduled_frequency(self):
        with tempfile.TemporaryDirectory() as tmp:
            for change in [{"agency": "agency_timezone\nAmerica/Chicago"},
                           {"shapes": "shape_id,shape_pt_sequence,shape_pt_lat,shape_pt_lon"},
                           {"frequencies": "trip_id,headway_secs\nlate,600"}]:
                with self.subTest(change=change), self.assertRaises(ValueError):
                    subway.build(feed(tmp, **change))

    def test_bad_times_and_reversed_platforms_do_not_create_rides(self):
        for clock in ["05:60:00", "99:11:20", "-1:00:00", "", "06:01:61"]:
            with self.subTest(clock=clock), self.assertRaises(ValueError):
                subway.seconds(clock)
        rows = [{"shape_pt_lat": "42.36", "shape_pt_lon": lon, "shape_pt_sequence": i}
                for i, lon in enumerate(["-71.1", "-71.09"])]
        with self.assertRaises(ValueError):
            subway.track(rows, [subway.point(r, "shape_pt") for r in reversed(rows)])
