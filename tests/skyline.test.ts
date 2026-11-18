import { describe, expect, it } from 'vitest';
import { barHeight, camera, depthOf, easeInOutCubic, parseChannels, pointInQuad, project, riseAt } from '../src/lib/skyline';

describe('skyline', () => {
  it('camera at e=0 looks straight down: no tilt, height invisible', () => {
    const c = camera(0, 0.5, 0.5); // orbit offsets ignored when flat
    expect(c.sn).toBeCloseTo(0);
    expect(c.ce).toBeCloseTo(0);
    expect(project(c, 3, 2, 10)).toEqual([expect.closeTo(3), expect.closeTo(2)]);
  });

  it('camera at e=1 shows height (z lifts the point up the screen)', () => {
    const c = camera(1);
    expect(project(c, 0, 0, 5)[1]).toBeLessThan(project(c, 0, 0, 0)[1]);
  });

  it('every bar is flat at t=0 and fully risen at t=1, older weeks rise first', () => {
    expect(riseAt(0, 0, 53, 0)).toBe(0);
    expect(riseAt(0, 52, 53, 6)).toBe(0);
    expect(riseAt(1, 0, 53, 0)).toBeCloseTo(1);
    expect(riseAt(1, 52, 53, 6)).toBeCloseTo(1);
    expect(riseAt(0.4, 0, 53, 0)).toBeGreaterThan(riseAt(0.4, 52, 53, 0));
  });

  it('bar height: empty days are slabs, busiest is tallest, scale multiplies', () => {
    expect(barHeight(0, 10)).toBe(0.2);
    expect(barHeight(10, 10)).toBeCloseTo(7.6);
    expect(barHeight(5, 10)).toBeLessThan(barHeight(10, 10));
    expect(barHeight(10, 10, 0.5)).toBeCloseTo(4);
  });

  it('depth grows toward the viewer', () => {
    const c = camera(1);
    expect(depthOf(c, 10, 6)).toBeGreaterThan(depthOf(c, 0, 0));
  });

  it('easing stays in range', () => {
    expect(easeInOutCubic(-1)).toBe(0);
    expect(easeInOutCubic(2)).toBe(1);
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5);
  });

  it('parses "R G B" css channels with fallback', () => {
    expect(parseChannels(' 12 34 56 ', [0, 0, 0])).toEqual([12, 34, 56]);
    expect(parseChannels('', [1, 2, 3])).toEqual([1, 2, 3]);
  });

  it('point in quad', () => {
    const q = [0, 0, 10, 0, 10, 10, 0, 10];
    expect(pointInQuad(q, 0, 5, 5)).toBe(true);
    expect(pointInQuad(q, 0, 15, 5)).toBe(false);
  });
});
