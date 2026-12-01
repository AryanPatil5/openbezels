import { describe, expect, it } from "vitest";
import { squirclePath } from "../src/render/squircle.js";

/** Points along every cubic of a path. */
function sample(path: string, per = 40): [number, number][] {
  const out: [number, number][] = [];
  let cur: [number, number] = [0, 0];
  for (const [, cmd, args] of path.matchAll(/([MLC])([^MLCz]*)/g)) {
    const v = args!.trim().split(/[ ,]+/).map(Number);
    if (cmd !== "C") { cur = [v[0]!, v[1]!]; out.push(cur); continue; }
    const [x0, y0] = cur;
    for (let i = 1; i <= per; i++) {
      const t = i / per, u = 1 - t;
      const f = (a: number, k: number) => u ** 3 * a + 3 * u * u * t * v[k]! + 3 * u * t * t * v[k + 2]! + t ** 3 * v[k + 4]!;
      out.push([f(x0, 0), f(y0, 1)]);
    }
    cur = [v[4]!, v[5]!];
  }
  return out;
}

/** Corner points of the top-right quadrant only. */
const topRight = (path: string, w: number, h: number) =>
  sample(path).filter(([x, y]) => x > w / 2 && y < h / 2);

describe("squirclePath", () => {
  it("passes through the 45 degree point of a circle of the same radius", () => {
    for (const s of [0, 0.3, 0.6, 1]) {
      const depth = Math.min(...sample(squirclePath(0, 0, 1000, 1000, 200, s)).map(([x, y]) => 1000 - x + y));
      expect(depth).toBeCloseTo(2 * 200 * (1 - Math.SQRT1_2), 0);
    }
  });

  it("has curvature that rises once and falls once", () => {
    const pts = topRight(squirclePath(0, 0, 1000, 2000, 200, 0.6), 1000, 2000);
    const k: number[] = [];
    for (let i = 8; i + 8 < pts.length; i += 8) {
      const [a, b, c] = [pts[i - 8]!, pts[i]!, pts[i + 8]!];
      const cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
      const d = (p: number[], q: number[]) => Math.hypot(p[0]! - q[0]!, p[1]! - q[1]!);
      k.push((200 * 2 * cross) / (d(a, b) * d(b, c) * d(a, c)));
    }
    const peak = Math.max(...k);
    const middle = k.slice(Math.floor(k.length * 0.42), Math.ceil(k.length * 0.58));
    expect(Math.min(...middle) / peak).toBeGreaterThan(0.95);
    const rising = k.slice(0, Math.floor(k.length / 2));
    rising.forEach((v, i) => i && expect(v).toBeGreaterThan(rising[i - 1]! - 0.04 * peak));
  });

  it("keeps an even gap between contours that share a reference", () => {
    const outer = sample(squirclePath(0, 0, 1302, 2716, 233, 0.6, 186), 60);
    const inner = sample(squirclePath(47, 47, 1208, 2622, 186, 0.6, 186), 60).filter(([x, y]) => x > 651 && y < 1300);
    const corner = inner.filter(([x, y]) => x < 1254.9 && y > 47.1);
    expect(corner.length).toBeGreaterThan(100);
    for (const [x, y] of corner) {
      const gap = Math.min(...outer.map(([a, b]) => Math.hypot(a - x, b - y)));
      expect(Math.abs(gap - 47)).toBeLessThan(0.5);
    }
  });

  it("stays inside its box when the radius is too big for it", () => {
    for (const [x, y] of sample(squirclePath(0, 0, 300, 100, 500))) {
      expect(x).toBeGreaterThanOrEqual(-0.01);
      expect(x).toBeLessThanOrEqual(300.01);
      expect(y).toBeGreaterThanOrEqual(-0.01);
      expect(y).toBeLessThanOrEqual(100.01);
    }
  });

  it("rounds each corner by its own radius", () => {
    const pts = sample(squirclePath(0, 0, 1000, 1000, [0, 100, 200, 50]));
    const depth = (f: (x: number, y: number) => number) => Math.min(...pts.map(([x, y]) => f(x, y)));
    const d = (r: number) => 2 * r * (1 - Math.SQRT1_2);
    expect(depth((x, y) => x + y)).toBeCloseTo(0, 0);
    expect(depth((x, y) => 1000 - x + y)).toBeCloseTo(d(100), 0);
    expect(depth((x, y) => 2000 - x - y)).toBeCloseTo(d(200), 0);
    expect(depth((x, y) => x + 1000 - y)).toBeCloseTo(d(50), 0);
  });

  it("draws a plain rectangle at radius 0", () => {
    expect(squirclePath(1, 2, 30, 40, 0)).toBe("M1 2h30v40h-30z");
  });
});
