import assert from "node:assert/strict";
import test from "node:test";
import {
  completionCount,
  dayKey,
  normalizePulse,
  pointsFor,
  streakOf,
  toggleHabit,
  weekAverage,
  weekScores,
} from "../src/pulse.js";

const now = new Date(2026, 11, 10, 15, 0, 0);

test("day keys use the local calendar, not UTC", () => {
  assert.equal(dayKey(0, now), "2026-12-10");
  assert.equal(dayKey(1, now), "2026-12-09");
});

test("old done flags become today's completions and the score matches them", () => {
  const pulse = normalizePulse({
    habits: [
      { id: "water", label: "water", points: 2, done: false },
      { id: "walk", label: "walk", points: 8, done: true },
      { id: "read", label: "read", points: 8, done: true },
    ],
  }, now);
  assert.deepEqual(pulse.byDay["2026-12-10"], ["walk", "read"]);
  assert.equal(pointsFor(pulse, 0, now), 16);
  assert.equal(weekAverage(pulse, now), Math.round(16 / 7));
  assert.deepEqual(weekScores(pulse, now), [0, 0, 0, 0, 0, 0, 16]);
});

test("checking a habit updates today without changing earlier days", () => {
  const pulse = normalizePulse({
    habits: [
      { id: "water", label: "water", points: 2 },
      { id: "walk", label: "walk", points: 8 },
    ],
    byDay: { "2026-12-09": ["walk"], "2026-12-10": [] },
  }, now);
  const next = toggleHabit(pulse, "water", now);
  assert.deepEqual(next.byDay["2026-12-10"], ["water"]);
  assert.deepEqual(next.byDay["2026-12-09"], ["walk"]);
  assert.equal(pointsFor(next, 0, now), 2);
  assert.equal(pointsFor(next, 1, now), 8);
});

test("streak counts completed days and keeps yesterday when today is still open", () => {
  const pulse = normalizePulse({
    habits: [{ id: "walk", label: "walk", points: 8 }],
    byDay: { "2026-12-08": ["walk"], "2026-12-09": ["walk"], "2026-12-10": [] },
  }, now);
  assert.equal(streakOf(pulse, now), 2);
  assert.equal(streakOf(toggleHabit(pulse, "walk", now), now), 3);
  assert.equal(completionCount(pulse, 0, 6, now), 2);
});
