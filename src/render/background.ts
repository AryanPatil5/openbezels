export interface Background {
  stops: { at: number; color: string }[];
  /** CSS angle: 0 points up, 90 right. */
  angle: number;
}

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const PRESET = "linear-gradient(135deg, #6d8bff, #c9a7ff)";

const expand = (hex: string) =>
  (hex.length === 4 ? `#${hex.slice(1).split("").map((c) => c + c).join("")}` : hex).toLowerCase();

/**
 * Accepts `transparent`, a hex color, `gradient` for a built-in one, two or more
 * comma-separated hex colors, or `linear-gradient(<angle>deg, <hex>, <hex>...)`.
 */
export function parseBackground(input: string | undefined): Background | undefined {
  const text = input?.trim();
  if (!text || text === "transparent") return undefined;
  if (text === "gradient") return parseBackground(PRESET);
  const body = /^linear-gradient\((.*)\)$/i.exec(text)?.[1] ?? text;
  const parts = body.split(",").map((p) => p.trim());
  let angle = 135;
  const deg = /^(-?\d+(?:\.\d+)?)deg$/i.exec(parts[0]!);
  if (deg) {
    angle = Number(deg[1]);
    parts.shift();
  }
  const bad = parts.find((p) => !HEX.test(p));
  if (bad !== undefined || parts.length === 0 || (deg && parts.length < 2))
    throw new Error(
      `Can't read background "${input}". Use a hex color (#1e1e2e), two or more hex colors (#6d8bff,#c9a7ff), ` +
        `linear-gradient(135deg, #6d8bff, #c9a7ff), gradient, or transparent.`,
    );
  const last = Math.max(1, parts.length - 1);
  return { angle, stops: parts.map((color, i) => ({ at: i / last, color: expand(color) })) };
}

/** SVG for a filled canvas: defs and the rect that uses them. */
export function backgroundSvg(bg: Background, width: number, height: number, id: string) {
  if (bg.stops.length === 1)
    return { defs: "", rect: `<rect width="${width}" height="${height}" fill="${bg.stops[0]!.color}"/>` };
  // Gradient line length that makes the end colors land in the corners, as in CSS.
  const a = (bg.angle * Math.PI) / 180;
  const half = (Math.abs(width * Math.sin(a)) + Math.abs(height * Math.cos(a))) / 2;
  const [dx, dy] = [Math.sin(a) * half, -Math.cos(a) * half];
  const f = (v: number) => String(Math.round(v * 100) / 100);
  const stops = bg.stops.map((s) => `<stop offset="${f(s.at)}" stop-color="${s.color}"/>`).join("");
  return {
    defs: `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(width / 2 - dx)}" y1="${f(height / 2 - dy)}" x2="${f(width / 2 + dx)}" y2="${f(height / 2 + dy)}">${stops}</linearGradient>`,
    rect: `<rect width="${width}" height="${height}" fill="url(#${id})"/>`,
  };
}
