import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { departures, destinations, nearestStation, rideProgress, serviceEpoch } from "./subway-timetable.mjs";
import { instants, localFields } from "./sky-clock.mjs";

const data = JSON.parse(readFileSync(new URL("../data/subway-timetable.json", import.meta.url)));
const at = (day, time) => instants(day, time)[0];
const board = (from, to, when, n) => departures(data, "place-" + from, "place-" + to, when, n);

test("scheduled Red and Green rides have real stops, ordered calls, paths and service dates", () => {
  assert.equal(data.feed.sha256, "a21264e080294e9515cc8ef5a1953a3534eec7c5cae65d8843ea6f27c379efde");
  assert.equal(Object.keys(data.calendar).length, 104);
  assert.equal(Object.keys(data.stations).length, 11);
  assert.equal(Object.keys(data.platforms).length, 21);
  const active = new Set(Object.values(data.calendar).flat()), keys = new Set();
  assert.deepEqual(active, new Set(Object.keys(data.services)));
  for (const service of active) {
    for (const [id, key, start, timing] of data.services[service]) {
      assert.ok(!keys.has(id)); keys.add(id);
      const p = data.patterns[key], t = data.offsets[timing];
      assert.equal(t.length, p.stops.length * 2);
      assert.ok(data.paths[p.shape].length > 2 && start >= 0 && start < 48 * 3600);
      assert.ok(p.headsign && ["Red", "Green-D", "Green-E"].includes(p.route));
      for (const [i, id] of p.stops.entries()) {
        assert.ok(data.stations[data.platforms[id].station]);
        assert.ok(t[2 * i + 1] >= t[2 * i]);
        if (i) assert.ok(t[2 * i] > t[2 * i - 1]);
      }
    }
  }
  assert.equal(keys.size, 7726);
});

test("the Red Line follows holiday service through Davis to Charles/MGH and back after midnight", () => {
  const [first] = board("alfcl", "chmnl", at("2026-12-31", "08:00"));
  assert.equal(first.tripId, "80191545");
  assert.equal(first.headsign, "Braintree");
  assert.deepEqual(first.calls.map(c => c.name), ["Alewife", "Davis", "Porter", "Harvard", "Central", "Kendall/MIT", "Charles/MGH"]);
  assert.equal(first.departure, at("2026-12-31", "08:01"));
  assert.equal(first.arrival, at("2026-12-31", "08:16"));
  const instant = at("2027-01-01", "00:15"), [late] = board("chmnl", "alfcl", instant);
  assert.equal(late.tripId, "80191520");
  assert.equal(late.departure, instant);
  assert.equal(late.arrival, at("2027-01-01", "00:31"));
  assert.equal(late.day, "2026-12-31");
  assert.notEqual(board("chmnl", "alfcl", instant + 1)[0].tripId, late.tripId);
  assert.ok(board("chmnl", "alfcl", at("2027-04-04", "00:05"))[0].day === "2027-04-03");
  assert.deepEqual(board("chmnl", "alfcl", at("2027-04-04", "12:00")), []);
});

test("Green D and E remain distinct even at the same minute and respect spring clock changes", () => {
  const both = board("lech", "spmnl", at("2027-01-02", "12:00"), 2);
  assert.deepEqual(both.map(r => r.route), ["Green-D", "Green-E"]);
  assert.equal(both[0].departure, both[1].departure);
  assert.equal(both[0].arrival, both[1].arrival);
  assert.notEqual(both[0].tripId, both[1].tripId);
  assert.equal(serviceEpoch("2027-03-14"), Date.parse("2027-03-14T04:00Z"));
  const [spring] = board("lech", "esomr", at("2027-03-14", "09:00"));
  assert.equal(spring.headsign, "Medford/Tufts");
  assert.equal(localFields(spring.departure).time, "09:07:00");
  assert.equal(localFields(spring.arrival).time, "09:11:00");
  assert.equal(board("lech", "unsqu", at("2027-03-14", "09:00"))[0].route, "Green-D");
});

test("no transfers, fabricated dates, missing stops or trips forbidden by the feed", () => {
  const now = at("2027-02-03", "10:00");
  for (const [a, b] of [["alfcl", "lech"], ["cntsq", "cntsq"], ["missing", "cntsq"], ["unsqu", "esomr"]])
    assert.deepEqual(board(a, b, now), []);
  assert.deepEqual(board("cntsq", "knncl", NaN), []);
  assert.deepEqual(new Set(destinations(data, "place-lech")), new Set(["place-unsqu", "place-esomr", "place-spmnl"]));
  for (const [id, s] of Object.entries(data.stations))
    for (const xy of Object.values(s.entrances)) assert.equal(nearestStation(data, ...xy), id);
  const copy = structuredClone(data);
  for (const p of copy.patterns) p.dropoff = "1".repeat(p.stops.length);
  assert.deepEqual(departures(copy, "place-harsq", "place-cntsq", now), []);
  for (const p of copy.patterns) { p.dropoff = "0".repeat(p.stops.length); p.pickup = "1".repeat(p.stops.length); }
  assert.deepEqual(destinations(copy, "place-knncl"), []);
  assert.deepEqual(departures(copy, "place-harsq", "place-cntsq", now), []);
});

test("wait, board, stop and arrive at published instants, preserving any actual dwell", () => {
  const [run] = board("alfcl", "chmnl", at("2026-12-31", "08:00"));
  assert.equal(rideProgress(run, run.departure - 1).phase, "waiting");
  assert.equal(rideProgress(run, run.departure).phase, "station");
  for (let i = 0; i < run.calls.length - 1; i++) {
    const start = run.calls[i].departure, end = run.calls[i + 1].arrival;
    const halfway = rideProgress(run, (start + end) / 2);
    assert.equal(halfway.fraction, .5);
    assert.ok(rideProgress(run, start + 1).fraction < 1e-8);
    let previous = 0;
    for (let time = start + 1; time < end; time += 733) {
      const p = rideProgress(run, time);
      assert.equal(p.phase, "moving");
      assert.equal(p.index, i);
      assert.ok(p.fraction > previous && p.fraction < 1);
      previous = p.fraction;
    }
    assert.equal(rideProgress(run, end).index, i + 1);
  }
  assert.equal(rideProgress(run, run.arrival).phase, "arrived");
  run.calls[2].departure += 16000;
  assert.equal(rideProgress(run, run.calls[2].arrival + 7000).phase, "station");
});
