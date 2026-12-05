import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  KEY, blank, clean, key, addD, tasksFor, dayStat, dayRatio, streaks,
  applyStarter, delRoutine, restoreRoutine, restRange, undoRest,
  parseBackup, parseQuickAdd,
} from '../src/lib/logic.js';

const day = (y, m, d) => new Date(y, m - 1, d);
const routine = (o = {}) => ({ id: 'r1', name: 'Gym', time: '07:00', days: [0, 1, 2, 3, 4, 5, 6], ...o });

test('applyStarter keeps completion and excused history', () => {
  const s = blank();
  s.completions['2026-01-01'] = { 'routine:old:2026-01-01': true };
  s.excused['2026-01-02'] = { 'routine:old:2026-01-02': true };
  applyStarter(s);
  assert.equal(s.completions['2026-01-01']['routine:old:2026-01-01'], true);
  assert.equal(s.excused['2026-01-02']['routine:old:2026-01-02'], true);
});

test('deleting a routine keeps its marks; undo restores the routine', () => {
  const s = blank();
  s.routines = [routine()];
  s.completions['2026-01-01'] = { 'routine:r1:2026-01-01': true };
  const sn = delRoutine(s, 'r1');
  assert.equal(s.routines.length, 0);
  assert.equal(s.completions['2026-01-01']['routine:r1:2026-01-01'], true);
  restoreRoutine(s, sn);
  assert.equal(s.routines.length, 1);
});

test('best streak is not capped at 365 days', () => {
  const s = blank();
  s.routines = [routine()];
  const today = day(2026, 6, 1);
  for (let i = 0; i < 400; i++) {
    const k = key(addD(today, -i));
    s.completions[k] = { ['routine:r1:' + k]: true };
  }
  const r = streaks(s, today);
  assert.equal(r.cur, 400);
  assert.equal(r.best, 400);
});

test('a routine with createdAt does not apply to earlier dates', () => {
  const s = blank();
  s.routines = [routine({ createdAt: '2026-01-10' })];
  assert.equal(tasksFor(s, day(2026, 1, 9)).length, 0);
  assert.equal(tasksFor(s, day(2026, 1, 10)).length, 1);
  assert.deepEqual(dayRatio(s, day(2026, 1, 9)), { n: 0, t: 0 });
});

test('clean keeps a valid createdAt and drops an invalid one', () => {
  const ok = clean({ routines: [{ id: 'r1', name: 'Gym', time: '07:00', days: [1], createdAt: '2026-01-10' }] });
  assert.equal(ok.routines[0].createdAt, '2026-01-10');
  const bad = clean({ routines: [{ id: 'r1', name: 'Gym', time: '07:00', days: [1], createdAt: 'not-a-date' }] });
  assert.equal(bad.routines[0].createdAt, undefined);
});

test('parseBackup reports how many entries it dropped', () => {
  const text = JSON.stringify({
    format: 'gigachad-agenda-backup', version: 1, storageKey: KEY,
    routines: [
      { id: 'r1', name: 'Gym', time: '07:00', days: [1] },
      { id: 'r2', name: 'Bad', time: '9:00', days: [1] },
    ],
    customTasks: {}, completions: {},
  });
  const r = parseBackup(text);
  assert.equal(r.dropped, 1);
  assert.equal(r.data.routines.length, 1);
});

test('dayRatio agrees with dayStat when marks are mixed', () => {
  const s = blank();
  s.routines = [routine()];
  s.customTasks['2026-01-10'] = { x1: { time: '08:00', title: 'Call' }, x2: { time: '09:00', title: 'Email' } };
  s.completions['2026-01-10'] = { 'routine:r1:2026-01-10': true };
  s.excused['2026-01-10'] = { x1: true };
  const st = dayStat(s, day(2026, 1, 10));
  assert.deepEqual(dayRatio(s, day(2026, 1, 10)), { n: st.n, t: st.active });
});

test('restRange counts days across a DST change and undo removes only what it added', () => {
  const s = blank();
  s.routines = [routine()];
  const added = restRange(s, '2026-03-07', '2026-03-09'); // US DST starts 2026-03-08
  assert.ok(added && added.length === 3);
  undoRest(s, added);
  assert.equal(Object.keys(s.excused).length, 0);
});

test('restRange rejects reversed and over-long ranges', () => {
  const s = blank();
  s.routines = [routine()];
  assert.equal(restRange(s, '2026-01-10', '2026-01-09'), null);
  assert.equal(restRange(s, '2026-01-01', '2026-06-01'), null);
});

test('parseQuickAdd accepts a time and rejects invalid times', () => {
  assert.deepEqual(parseQuickAdd('+ 14:30 Dentist'), { time: '14:30', title: 'Dentist' });
  assert.deepEqual(parseQuickAdd('+ Dentist'), { time: '09:00', title: 'Dentist' });
  assert.equal(parseQuickAdd('+ 24:00 Dentist'), null);
  assert.equal(parseQuickAdd('Dentist'), null);
});

test('parseBackup rejects the wrong format or version', () => {
  assert.ok(parseBackup('{"format":"other"}').error);
  assert.ok(parseBackup(JSON.stringify({ format: 'gigachad-agenda-backup', version: 2, storageKey: KEY, routines: [], customTasks: {}, completions: {} })).error);
});

test('parseBackup accepts a v1 backup without the optional excused field', () => {
  const text = JSON.stringify({ format: 'gigachad-agenda-backup', version: 1, storageKey: KEY, routines: [], customTasks: {}, completions: {}, notes: { '2026-01-01': 'hi' } });
  const r = parseBackup(text);
  assert.equal(r.error, undefined);
  assert.equal(r.data.notes['2026-01-01'], 'hi');
});
