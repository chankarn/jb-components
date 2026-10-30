import { describe, expect, it } from 'vitest';
import {
  absMinutes, addDaysYmd, blockedRanges, bookedMinutes, daySegments, freeRanges, durationLabel, formatTime, joinDateTime, layoutLanes, overlap, parseDateTime, snap, tapRange, timeRangeLabel, weekDays,
  type SchedEvent,
} from '@/lib/schedule';

const ev = (id: string, start: string, end: string, extra: Partial<SchedEvent> = {}): SchedEvent => ({ id, title: id, start, end, ...extra });

describe('date/time helpers', () => {
  it('parses and joins local date-times', () => {
    expect(parseDateTime('2026-10-29T09:30')).toEqual({ ymd: '2026-10-29', min: 570 });
    expect(parseDateTime('2026-13-01T09:00')).toBeNull();
    expect(parseDateTime('nope')).toBeNull();
    expect(joinDateTime('2026-10-29', 570)).toBe('2026-10-29T09:30');
    expect(joinDateTime('2026-10-31', 1440)).toBe('2026-11-01T00:00'); // ข้ามเดือน
    expect(joinDateTime('2026-01-01', -30)).toBe('2025-12-31T23:30');
  });
  it('measures across days', () => {
    expect(absMinutes('2026-10-30T01:00') - absMinutes('2026-10-29T23:00')).toBe(120);
    expect(addDaysYmd('2026-12-31', 1)).toBe('2027-01-01');
  });
  it('builds a week from any day in it', () => {
    // 29 ต.ค. 2569 เป็นวันพฤหัส
    expect(weekDays('2026-10-29')).toEqual(['2026-10-26', '2026-10-27', '2026-10-28', '2026-10-29', '2026-10-30', '2026-10-31', '2026-11-01']);
    expect(weekDays('2026-10-29', 0)[0]).toBe('2026-10-25');
    expect(weekDays('2026-10-26')[0]).toBe('2026-10-26'); // วันจันทร์เอง
  });
  it('snaps and formats', () => {
    expect(snap(37, 15)).toBe(30);
    expect(snap(38, 15)).toBe(45);
    expect(snap(31, 30, 'floor')).toBe(30);
    expect(snap(31, 30, 'ceil')).toBe(60);
    expect(formatTime(570)).toBe('09:30');
    expect(formatTime(1440)).toBe('24:00');
    expect(timeRangeLabel(540, 630)).toBe('09:00–10:30');
    expect(durationLabel(90)).toBe('1 ชม. 30 นาที');
    expect(durationLabel(45, 'en')).toBe('45m');
  });
});

describe('daySegments', () => {
  it('clips to the visible range and splits overnight events', () => {
    const list = [ev('a', '2026-10-29T06:00', '2026-10-29T09:00'), ev('b', '2026-10-29T22:00', '2026-10-30T02:00'), ev('c', '2026-10-28T10:00', '2026-10-28T11:00')];
    const thu = daySegments(list, '2026-10-29', 7 * 60, 23 * 60);
    expect(thu.map((s) => [s.event.id, s.start, s.end, s.clippedStart, s.clippedEnd])).toEqual([
      ['a', 420, 540, true, false],
      ['b', 1320, 1380, false, true],
    ]);
    const fri = daySegments(list, '2026-10-30');
    expect(fri.map((s) => [s.event.id, s.start, s.end, s.clippedStart])).toEqual([['b', 0, 120, true]]);
  });
  it('ignores zero-length or inverted events', () => {
    expect(daySegments([ev('x', '2026-10-29T10:00', '2026-10-29T10:00'), ev('y', '2026-10-29T11:00', '2026-10-29T10:00')], '2026-10-29')).toEqual([]);
  });
});

describe('layoutLanes', () => {
  const lay = (items: [number, number][], minDur = 0) => layoutLanes(items.map(([start, end]) => ({ start, end })), minDur).map((x) => [x.lane, x.lanes, x.span]);
  it('keeps non-overlapping events full width', () => {
    expect(lay([[540, 600], [600, 660]])).toEqual([[0, 1, 1], [0, 1, 1]]);
  });
  it('splits overlapping events into lanes', () => {
    expect(lay([[540, 660], [570, 630], [600, 690]])).toEqual([[0, 3, 1], [1, 3, 1], [2, 3, 1]]);
  });
  it('reuses a freed lane and lets an event span free lanes to its right', () => {
    // a 9–11 · b 9–10 · c 10–11 → b, c share lane 1 · a lane 0
    expect(lay([[540, 660], [540, 600], [600, 660]])).toEqual([[0, 2, 1], [1, 2, 1], [1, 2, 1]]);
    // a 9–12 (lane0) · b 9–10 (lane1) · c 9–9:30 (lane2) · d 10–12 → lane1, spans lane2 too
    expect(lay([[540, 720], [540, 600], [540, 570], [600, 720]])).toEqual([[0, 3, 1], [1, 3, 1], [2, 3, 1], [1, 3, 2]]);
  });
  it('treats very short events as taller so they do not visually collide', () => {
    expect(lay([[540, 545], [550, 600]])).toEqual([[0, 1, 1], [0, 1, 1]]);
    expect(lay([[540, 545], [550, 600]], 30)).toEqual([[0, 2, 1], [1, 2, 1]]);
  });
  it('keeps the input order in the output', () => {
    const out = layoutLanes([{ start: 600, end: 660, id: 'late' }, { start: 540, end: 600, id: 'early' }]);
    expect(out.map((x) => x.id)).toEqual(['late', 'early']);
  });
});

describe('bookedMinutes', () => {
  it('merges overlaps', () => {
    expect(bookedMinutes([{ start: 540, end: 600 }, { start: 570, end: 660 }, { start: 720, end: 780 }])).toBe(180);
    expect(bookedMinutes([])).toBe(0);
  });
});

describe('blocked ranges', () => {
  const from = 480; // 08:00
  const to = 1080; // 18:00
  it('clips a blocked range to the day and the visible hours', () => {
    const b = [{ start: '2026-10-29T07:00', end: '2026-10-29T09:00', label: 'ปิด' }];
    expect(blockedRanges(b, '2026-10-29', undefined, from, to)).toEqual([{ start: 480, end: 540, label: 'ปิด' }]);
    expect(blockedRanges(b, '2026-10-30', undefined, from, to)).toEqual([]);
  });
  it('applies a resource-specific range only to that resource', () => {
    const b = [{ start: '2026-10-29T00:00', end: '2026-10-30T00:00', resourceId: 'a' }];
    expect(blockedRanges(b, '2026-10-29', 'a', from, to)).toHaveLength(1);
    expect(blockedRanges(b, '2026-10-29', 'b', from, to)).toHaveLength(0);
    expect(blockedRanges(b, '2026-10-29', undefined, from, to)).toHaveLength(1); // คอลัมน์ไม่ผูกทรัพยากร (สัปดาห์) ใช้ทุกช่วง
  });
  it('blocks the past: earlier days fully, today up to now, later days not at all', () => {
    const now = { ymd: '2026-10-29', min: 630 };
    expect(blockedRanges(undefined, '2026-10-28', undefined, from, to, now)).toEqual([{ start: from, end: to }]);
    expect(blockedRanges(undefined, '2026-10-29', undefined, from, to, now)).toEqual([{ start: from, end: 630 }]);
    expect(blockedRanges(undefined, '2026-10-30', undefined, from, to, now)).toEqual([]);
    expect(blockedRanges(undefined, '2026-10-29', undefined, from, to, { ymd: '2026-10-29', min: 300 })).toEqual([]); // ก่อนช่วงที่แสดง
  });
});

describe('free ranges', () => {
  it('returns the gaps between busy ranges', () => {
    expect(freeRanges([{ start: 540, end: 600 }, { start: 660, end: 720 }], 480, 1080)).toEqual([
      { start: 480, end: 540 }, { start: 600, end: 660 }, { start: 720, end: 1080 },
    ]);
  });
  it('merges overlapping busy ranges and drops short gaps', () => {
    expect(freeRanges([{ start: 540, end: 660 }, { start: 600, end: 700 }], 480, 1080, 60)).toEqual([{ start: 480, end: 540 }, { start: 700, end: 1080 }]);
    expect(freeRanges([{ start: 480, end: 1080 }], 480, 1080)).toEqual([]);
    expect(freeRanges([], 480, 1080)).toEqual([{ start: 480, end: 1080 }]);
    expect(freeRanges([{ start: 500, end: 520 }], 480, 1080, 60)).toEqual([{ start: 520, end: 1080 }]);
  });
});

describe('tapRange (กดเฉยๆ บนช่องว่าง)', () => {
  const o = { step: 30, from: 480, to: 1080, duration: 60 };
  it('starts at the tapped slot and lasts `duration`', () => {
    expect(tapRange(9 * 60 + 40, o)).toEqual({ start: 570, end: 630 });
  });
  it('keeps the tapped start for the last slot (17:30 → 17:30–18:00, not 17:00)', () => {
    expect(tapRange(17 * 60 + 40, o)).toEqual({ start: 1050, end: 1080 });
    expect(tapRange(17 * 60 + 5, o)).toEqual({ start: 1020, end: 1080 });
  });
  it('refuses a blocked slot and stops before the next blocked range', () => {
    const blocked = [{ start: 600, end: 660 }];
    expect(tapRange(10 * 60 + 10, { ...o, blocked })).toBeNull();
    expect(tapRange(9 * 60 + 40, { ...o, blocked })).toEqual({ start: 570, end: 600 }); // ไม่ล้ำช่วงปิด 10:00
    expect(tapRange(9 * 60, { ...o, blocked })).toEqual({ start: 540, end: 600 });
    expect(tapRange(11 * 60, { ...o, blocked })).toEqual({ start: 660, end: 720 });
  });
  it('clamps taps outside the visible range', () => {
    expect(tapRange(100, o)).toEqual({ start: 480, end: 540 });
    expect(tapRange(2000, o)).toEqual({ start: 1050, end: 1080 });
  });
  it('overlap uses half-open ranges', () => {
    expect(overlap(0, 10, 10, 20)).toBe(false);
    expect(overlap(0, 11, 10, 20)).toBe(true);
  });
});
