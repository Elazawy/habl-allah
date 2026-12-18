import assert from 'node:assert/strict';
import test from 'node:test';
import { ALL_LESSON_DATES, filterLessons, lessonRange } from '../src/lib/lessonPeriod.js';

const iso = (day, time = '00:00:00') => new Date(day + 'T' + time).toISOString();
const lesson = (created_at) => ({ created_at, lesson_date: '2025-02-12' });

test('last week covers the last completed Saturday through Friday', () => {
  for (const day of [12, 18]) {
    const range = lessonRange({ period: 'week' }, new Date(2026, 11, day, 12));
    assert.equal(range.start, iso('2026-12-05'));
    assert.equal(range.end, iso('2026-12-12'));
  }
});

test('previous calendar month rolls over years and covers leap days', () => {
  for (const [today, from, to] of [
    [new Date(2026, 0, 12), '2025-12-01', '2026-01-01'],
    [new Date(2024, 2, 31), '2024-02-01', '2024-03-01'],
  ]) {
    const range = lessonRange({ period: 'month' }, today);
    assert.equal(range.start, iso(from));
    assert.equal(range.end, iso(to));
  }
});

test('custom period includes both calendar dates and counts creation timestamps only', () => {
  const lessons = [
    lesson(iso('2026-12-15', '23:59:59.999')),
    lesson(iso('2026-12-16')),
    lesson(iso('2026-12-16', '23:59:59.999')),
    lesson(iso('2026-12-17')),
  ];
  const filter = { period: 'custom', from: '2026-12-16', to: '2026-12-16' };
  assert.deepEqual(filterLessons(lessons, lessonRange(filter)), lessons.slice(1, 3));
  assert.equal(filterLessons(lessons, lessonRange({ ...filter, from: '' })).length, 3);
  assert.equal(filterLessons(lessons, lessonRange({ ...filter, to: '' })).length, 3);
  assert.equal(lessonRange({ ...filter, to: '2026-12-15' }).invalid, true);
  assert.equal(filterLessons(lessons, lessonRange(ALL_LESSON_DATES)).length, 4);
  assert.equal(filterLessons(lessons, lessonRange({ period: 'custom', to: '2025-02-12' })).length, 0);
});
