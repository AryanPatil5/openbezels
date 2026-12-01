/**
 * Continuous-curvature rounded rectangles.
 *
 * A plain rounded rectangle jumps from zero curvature to 1/r where the edge
 * meets the arc. Here curvature ramps up linearly, holds, and ramps back down,
 * so the corner has no knuckle. The shape is integrated from that curvature
 * profile and emitted as cubics.
 *
 * `smoothing` is the share of the corner spent ramping: 0 is a circular arc, 1
 * ramps all the way to the middle. The radius means the same at every setting:
 * the corner always passes through the 45 degree point of a circle that size.
 */

/** One radius for every corner, or top-left, top-right, bottom-right, bottom-left. */
export type Radius = number | readonly [number, number, number, number];
export type Corners = [number, number, number, number];

export const corners = (r: Radius): Corners => (typeof r === "number" ? [r, r, r, r] : [...r]);

/** Radii for a shape `gap` px inside another one concentric with it. Negative gaps grow. */
export const insetRadius = (outer: Radius, gap: number): Corners =>
  corners(outer).map((r) => Math.max(0, r - gap)) as Corners;

interface Point {
  /** Position along and away from the edge, starting where the corner begins. */
  x: number;
  y: number;
  /** Tangent angle, 0 along the incoming edge to PI/2 along the outgoing one. */
  angle: number;
}

interface Corner {
  points: Point[];
  /** Distance along each edge the corner takes up. */
  extent: number;
}

const STEPS = 240;
const SEGMENTS = 8;

export const fmt = (v: number): string => String(Math.round(v * 1000) / 1000 || 0);

function unitCorner(smoothing: number): Corner {
  const ramp = Math.min(1, Math.max(0, smoothing)) / 2;
  const area = 1 - ramp;
  const angleAt = (t: number) => {
    // Integral of the trapezoid, scaled to turn exactly a quarter circle.
    const up = (u: number) => (u < ramp ? (u * u) / (2 * ramp) : u - ramp / 2);
    const raw = t <= 0.5 ? up(t) : area - up(1 - t);
    return ((raw / area) * Math.PI) / 2;
  };
  const points: Point[] = [{ x: 0, y: 0, angle: 0 }];
  let x = 0;
  let y = 0;
  for (let i = 0; i < STEPS; i++) {
    const mid = angleAt((i + 0.5) / STEPS);
    x += Math.cos(mid) / STEPS;
    y += Math.sin(mid) / STEPS;
    points.push({ x, y, angle: angleAt((i + 1) / STEPS) });
  }
  const half = points[STEPS / 2]!;
  // Gap between the sharp corner and the curve, against a unit circle's.
  const scale = (1 - Math.SQRT1_2) / half.y;
  const scaled = points.map((p) => ({ x: p.x * scale, y: p.y * scale, angle: p.angle }));
  return { points: scaled, extent: x * scale };
}

/** Largest smoothing up to `wanted` whose corner fits in `limit` radii. */
function fit(wanted: number, limit: number): Corner {
  const full = unitCorner(wanted);
  if (full.extent <= limit) return full;
  let lo = 0;
  let hi = wanted;
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2;
    if (unitCorner(mid).extent <= limit) lo = mid;
    else hi = mid;
  }
  return unitCorner(lo);
}

interface Drawn {
  /** Distance along each edge the corner takes up. */
  p: number;
  cubics: number[][];
}

/** A corner with its origin where it starts, x along the incoming edge. */
function drawCorner(radius: number, smoothing: number, reference: number, limit: number): Drawn {
  const r = Math.min(radius, limit);
  if (r <= 0) return { p: 0, cubics: [] };
  // Offsetting inward past the tightest bend would fold the curve over itself.
  const base = reference > 0 ? Math.min(reference, r) : r;
  const gap = r - base;
  const { points, extent } = fit(smoothing, (limit - gap) / base);
  const at = (i: number) => {
    const q = points[Math.round((i / SEGMENTS) * STEPS)]!;
    return {
      x: q.x * base + gap * Math.sin(q.angle),
      y: q.y * base + gap * (1 - Math.cos(q.angle)),
      angle: q.angle,
    };
  };
  const cubics: number[][] = [];
  for (let i = 0; i < SEGMENTS; i++) {
    const a = at(i);
    const b = at(i + 1);
    const handle = Math.hypot(b.x - a.x, b.y - a.y) / 3 / Math.cos((b.angle - a.angle) / 4) ** 2;
    cubics.push([
      a.x + handle * Math.cos(a.angle), a.y + handle * Math.sin(a.angle),
      b.x - handle * Math.cos(b.angle), b.y - handle * Math.sin(b.angle),
      b.x, b.y,
    ]);
  }
  return { p: extent * base + gap, cubics };
}

/**
 * `reference` is the radius of the contour this one runs parallel to. Contours
 * that share a reference keep an exactly even gap all the way round.
 */
export function squirclePath(
  x: number,
  y: number,
  w: number,
  h: number,
  radius: Radius,
  smoothing = 0.6,
  reference: Radius = radius,
): string {
  const radii = corners(radius);
  if (radii.every((r) => r <= 0)) return `M${fmt(x)} ${fmt(y)}h${fmt(w)}v${fmt(h)}h${fmt(-w)}z`;
  const limit = Math.min(w, h) / 2;
  const refs = corners(reference);
  const [tl, tr, br, bl] = radii.map((r, i) => drawCorner(r, smoothing, refs[i]!, limit)) as [Drawn, Drawn, Drawn, Drawn];

  // The same shape of corner, a quarter turn at a time, clockwise from the top right.
  const placed: [Drawn, number, number, number, number][] = [
    [tr, x + w - tr.p, y, 1, 0],
    [br, x + w, y + h - br.p, 0, 1],
    [bl, x + bl.p, y + h, -1, 0],
    [tl, x, y + tl.p, 0, -1],
  ];
  const path = placed.map(([corner, ox, oy, cos, sin], i) => {
    const turn = (c: number[]) => {
      const out: string[] = [];
      for (let k = 0; k < c.length; k += 2)
        out.push(`${fmt(ox + c[k]! * cos - c[k + 1]! * sin)} ${fmt(oy + c[k]! * sin + c[k + 1]! * cos)}`);
      return `C${out.join(" ")}`;
    };
    return `${i === 0 ? "M" : "L"}${fmt(ox)} ${fmt(oy)}${corner.cubics.map(turn).join("")}`;
  });
  return `${path.join("")}z`;
}
