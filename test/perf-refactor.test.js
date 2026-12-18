import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blank, addD, key, dayRatio, streaks, breakdown } from '../src/lib/logic.js';

const day = (y, m, d) => new Date(y, m - 1, d);
const routine = (o = {}) => ({ id: 'r1', name: 'Gym', time: '07:00', days: [0, 1, 2, 3, 4, 5, 6], ...o });

const range = (a, b) => { const out = []; for (let i = a; i <= b; i++) out.push(i); return out; };
/** Marks the given day offsets (days before today) as done for a routine. */
const mark = (s, r, today, offsets) => offsets.forEach((i) => {
  const k = key(addD(today, -i));
  if (!s.completions[k]) s.completions[k] = {};
  s.completions[k][`routine:${r.id}:${k}`] = true;
});

/* Naive references: exact copies of the pre-refactor algorithms (git diff of src/lib/logic.js). */

function streaksNaive(s, today) {
  let cur = 0, best = 0, run = 0, i, r;
  for (i = 0; i < 1000; i++) {
    r = dayRatio(s, addD(today, -i));
    if (r.t === 0) continue;
    if (r.n === r.t) cur++; else if (i === 0) continue; else break;
  }
  for (i = 999; i >= 0; i--) {
    r = dayRatio(s, addD(today, -i));
    if (r.t === 0) continue;
    if (r.n === r.t) { run++; if (run > best) best = run; } else if (i === 0) continue; else run = 0;
  }
  return { cur, best };
}

function breakdownNaive(s, today) {
  const rows = s.routines.filter((r) => r.archived !== true).map((r) => {
    const pf = `routine:${r.id}:`;
    let done = 0, exp = 0, all = 0;
    for (let i = 0; i < 30; i++) {
      const d = addD(today, -i), k = key(d);
      if (r.createdAt && k < r.createdAt) continue;
      if (r.days.includes(d.getDay()) && !(s.excused[k] && s.excused[k][pf + k])) { exp++; if (s.completions[k] && s.completions[k][pf + k]) done++; }
    }
    Object.keys(s.completions).forEach((k) => Object.keys(s.completions[k]).forEach((id) => { if (id.indexOf(pf) === 0) all++; }));
    return { r, done, exp, all, pct: exp ? Math.round((done / exp) * 100) : 0 };
  });
  return rows.sort((a, b) => b.done - a.done || b.all - a.all);
}

/* ---------- streaks ---------- */

test('streaks: broken streak matches the naive reference', () => {
  const s = blank();
  const r = routine();
  s.routines = [r];
  const today = day(2026, 6, 1);
  mark(s, r, today, range(0, 4));   // 5-day current streak
  mark(s, r, today, range(6, 15));  // older 10-day streak; day -5 left open
  const got = streaks(s, today);
  assert.deepEqual(got, streaksNaive(s, today));
  assert.deepEqual(got, { cur: 5, best: 10 });
});

test('streaks: t=0 days interleaved in a weekly streak are skipped', () => {
  const s = blank();
  const today = day(2026, 6, 1);
  const r = routine({ days: [today.getDay()] });
  s.routines = [r];
  mark(s, r, today, [0, 7, 14, 28, 35]); // day -21 (same weekday) left open
  assert.deepEqual(dayRatio(s, addD(today, -1)), { n: 0, t: 0 });
  const got = streaks(s, today);
  assert.deepEqual(got, streaksNaive(s, today));
  assert.deepEqual(got, { cur: 3, best: 3 });
});

test('streaks: incomplete today follows the i===0 rule in both passes', () => {
  const s = blank();
  const r = routine();
  s.routines = [r];
  const today = day(2026, 6, 1);
  mark(s, r, today, range(1, 6));
  mark(s, r, today, range(8, 16)); // day -7 open, today open
  const got = streaks(s, today);
  assert.deepEqual(got, streaksNaive(s, today));
  assert.deepEqual(got, { cur: 6, best: 9 });
});

test('streaks: streak longer than 365 days is not capped', () => {
  const s = blank();
  const r = routine();
  s.routines = [r];
  const today = day(2026, 6, 1);
  mark(s, r, today, range(0, 499));
  const got = streaks(s, today);
  assert.deepEqual(got, streaksNaive(s, today));
  assert.deepEqual(got, { cur: 500, best: 500 });
});

test('streaks: state with no completions is zero in both passes', () => {
  const s = blank();
  s.routines = [routine()];
  const today = day(2026, 6, 1);
  const got = streaks(s, today);
  assert.deepEqual(got, streaksNaive(s, today));
  assert.deepEqual(got, { cur: 0, best: 0 });
});

test('streaks: an excused-only day becomes t=0 and does not break the run', () => {
  const s = blank();
  const r = routine();
  s.routines = [r];
  const today = day(2026, 6, 1);
  mark(s, r, today, range(0, 3));
  mark(s, r, today, range(5, 7));
  const exK = key(addD(today, -4));
  s.excused[exK] = { [`routine:r1:${exK}`]: true }; // day -4: only task excused
  assert.deepEqual(dayRatio(s, addD(today, -4)), { n: 0, t: 0 });
  const got = streaks(s, today);
  assert.deepEqual(got, streaksNaive(s, today));
  assert.deepEqual(got, { cur: 7, best: 7 });
});

/* ---------- breakdown ---------- */

test('breakdown: archived routines do not appear', () => {
  const s = blank();
  const r1 = routine({ id: 'r1' }), r2 = routine({ id: 'r2' }), r3 = routine({ id: 'r3', archived: true });
  s.routines = [r1, r2, r3];
  const today = day(2026, 6, 1);
  mark(s, r1, today, [0, 1]);
  mark(s, r2, today, [0]);
  mark(s, r3, today, range(0, 4));
  const got = breakdown(s, today);
  assert.deepEqual(got, breakdownNaive(s, today));
  assert.deepEqual(got.map((x) => x.r.id), ['r1', 'r2']);
  assert.deepEqual(got.map((x) => [x.done, x.all]), [[2, 2], [1, 1]]);
});

test('breakdown: createdAt excludes earlier days from exp but not from all', () => {
  const s = blank();
  const r = routine({ createdAt: '2026-05-25' });
  s.routines = [r];
  const today = day(2026, 6, 1);
  mark(s, r, today, [0, 1, 2]); // inside the window and after createdAt
  mark(s, r, today, [12]);      // 2026-05-20: before createdAt
  const got = breakdown(s, today);
  assert.deepEqual(got, breakdownNaive(s, today));
  assert.deepEqual({ exp: got[0].exp, done: got[0].done, all: got[0].all, pct: got[0].pct }, { exp: 8, done: 3, all: 4, pct: 38 });
});

test('breakdown: excused days leave exp', () => {
  const s = blank();
  const r = routine();
  s.routines = [r];
  const today = day(2026, 6, 1);
  mark(s, r, today, [0, 1, 2, 3, 4, 6, 7, 8, 9]);
  for (const i of [5, 10]) { const k = key(addD(today, -i)); s.excused[k] = { [`routine:r1:${k}`]: true }; }
  const got = breakdown(s, today);
  assert.deepEqual(got, breakdownNaive(s, today));
  assert.deepEqual({ exp: got[0].exp, done: got[0].done, all: got[0].all, pct: got[0].pct }, { exp: 28, done: 9, all: 9, pct: 32 });
});

test('breakdown: routine id containing colons is counted', () => {
  const s = blank();
  const r = routine({ id: 'a:b' });
  s.routines = [r];
  const today = day(2026, 6, 1);
  mark(s, r, today, [0]);
  mark(s, r, today, [40]); // outside the 30-day window
  const got = breakdown(s, today);
  assert.deepEqual(got, breakdownNaive(s, today));
  assert.deepEqual({ exp: got[0].exp, done: got[0].done, all: got[0].all, pct: got[0].pct }, { exp: 30, done: 1, all: 2, pct: 3 });
});

test('breakdown: custom and dateless ids are not counted in all', () => {
  const s = blank();
  const r = routine();
  s.routines = [r];
  const today = day(2026, 6, 1);
  mark(s, r, today, [0, 1]);
  const k0 = key(addD(today, -2));
  s.completions[k0] = {
    'gch-abc123': true,
    'gch-42': true,
    'routine:ghost': true, // starts with routine: but matches no routine pf
    'routine:r1': true,    // starts with routine: but has no :<date> tail
  };
  const got = breakdown(s, today);
  assert.deepEqual(got, breakdownNaive(s, today));
  assert.deepEqual({ exp: got[0].exp, done: got[0].done, all: got[0].all, pct: got[0].pct }, { exp: 30, done: 2, all: 2, pct: 7 });
});

test('breakdown: sorts by done desc then all desc, pct rounded', () => {
  const s = blank();
  const rA = routine({ id: 'rA' }), rB = routine({ id: 'rB' }), rC = routine({ id: 'rC' });
  s.routines = [rA, rB, rC]; // tie in done between rA and rB: all breaks it
  const today = day(2026, 6, 1);
  mark(s, rC, today, range(0, 5));   // done 6, all 6
  mark(s, rB, today, range(0, 4));   // done 5
  mark(s, rB, today, range(30, 34)); // +5 outside the window -> all 10
  mark(s, rA, today, range(0, 4));   // done 5, all 5
  const got = breakdown(s, today);
  assert.deepEqual(got, breakdownNaive(s, today));
  assert.deepEqual(got.map((x) => x.r.id), ['rC', 'rB', 'rA']);
  assert.deepEqual(got.map((x) => x.pct), [20, 17, 17]);
});

test('breakdown: ids are attributed to their exact routine, not to a prefix', () => {
  const s = blank();
  s.routines = [routine({ id: 'a' }), routine({ id: 'a:b' })];
  const today = day(2026, 6, 1);
  const k = key(today);
  // `routine:a:b:<date>` is generated as routine:${r.id}:${k}, so it belongs to "a:b".
  // The pre-refactor prefix scan also counted it under "a" (double count) and counted the
  // malformed `routine:a:xyz` (no :date tail). Both now stay out of "a".
  s.completions[k] = { [`routine:a:b:${k}`]: true, 'routine:a:xyz': true };
  const got = breakdown(s, today);
  assert.deepEqual(got.map((x) => ({ id: x.r.id, done: x.done, exp: x.exp, all: x.all, pct: x.pct })), [
    { id: 'a:b', done: 1, exp: 30, all: 1, pct: 3 },
    { id: 'a', done: 0, exp: 30, all: 0, pct: 0 },
  ]);
});
