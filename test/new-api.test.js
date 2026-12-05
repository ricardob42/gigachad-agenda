import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blank, daySummary, streakLit } from '../src/lib/logic.js';

const day = (y, m, d) => new Date(y, m - 1, d);
const routine = (o = {}) => ({ id: 'r1', name: 'Gym', time: '07:00', days: [0, 1, 2, 3, 4, 5, 6], ...o });

test('daySummary describes no tasks, rest days and progress', () => {
  assert.equal(daySummary({ t: [], n: 0, active: 0, ex: 0 }), 'no tasks');
  assert.equal(daySummary({ t: [{}], n: 0, active: 0, ex: 1 }), 'rest day');
  assert.equal(daySummary({ t: [{}, {}, {}], n: 1, active: 3, ex: 0 }), '1 of 3 done');
  assert.equal(daySummary({ t: [{}, {}], n: 1, active: 1, ex: 1 }), '1 of 1 done, 1 excused');
});

test('streakLit is false while today is incomplete', () => {
  const s = blank();
  s.routines = [routine()];
  assert.equal(streakLit(s, day(2026, 1, 10)), false);
  const k = '2026-01-10';
  s.completions[k] = { ['routine:r1:' + k]: true };
  assert.equal(streakLit(s, day(2026, 1, 10)), true);
  assert.equal(streakLit(s, day(2026, 1, 11)), false);
});
