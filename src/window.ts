import type { Device, Finish } from "./schema.js";
import { fmt, squirclePath } from "./render/squircle.js";

export const WINDOW_IDS = ["generic-browser", "generic-window"] as const;
export type WindowId = (typeof WINDOW_IDS)[number];

export interface Chrome {
  kind: "browser" | "window";
  /** Height of the bar above the screenshot. */
  bar: number;
  /** Size of one design pixel. */
  scale: number;
  url?: string;
}

export const isWindowId = (id: string): id is WindowId => (WINDOW_IDS as readonly string[]).includes(id);

const FINISHES: Finish[] = [
  { id: "light", label: "Light", bodyColor: "#f3f3f5", edgeGradient: [{ at: 0, color: "#f3f3f5" }, { at: 1, color: "#e6e6ea" }] },
  { id: "dark", label: "Dark", bodyColor: "#2b2b2f", edgeGradient: [{ at: 0, color: "#323236" }, { at: 1, color: "#232327" }] },
];

const PALETTE: Record<string, { ink: string; field: string; hairline: string; line: string; lineOpacity: number }> = {
  light: { ink: "#4b4b52", field: "#ffffff", hairline: "#000000", line: "#000000", lineOpacity: 0.16 },
  dark: { ink: "#c9c9d0", field: "#1b1b1e", hairline: "#ffffff", line: "#ffffff", lineOpacity: 0.16 },
};

/** A window around a screenshot of any size. */
export function windowDevice(
  id: WindowId,
  width: number,
  height: number,
  options: { url?: string; radius?: number } = {},
): Device {
  const kind = id === "generic-browser" ? "browser" : "window";
  // Drawn for a 1440 px wide window, and kept legible on narrow ones.
  const scale = Math.max(0.75, width / 1440);
  const bar = Math.round((kind === "browser" ? 54 : 38) * scale);
  const radius = Math.round(Math.min(Math.max(0, options.radius ?? 12 * scale), width / 2, (height + bar) / 2));
  return {
    id,
    displayName: kind === "browser" ? "Generic browser" : "Generic window",
    platform: "generic",
    year: 2026,
    screen: { width, height },
    body: { width, height: height + bar, cornerRadius: radius },
    screenInset: { top: bar, right: 0, bottom: 0, left: 0 },
    screenCornerRadius: [0, 0, Math.min(radius, height / 2), Math.min(radius, height / 2)],
    rim: 0,
    cornerSmoothing: 0.6,
    bezelColor: "#000000",
    cutout: { type: "none" },
    buttons: [],
    finishes: FINISHES,
    aliases: [],
    sources: [],
    checkedAt: "2026-12-01",
    verified: true,
    unverified: [],
    chrome: { kind, bar, scale, ...(options.url !== undefined && { url: options.url }) },
  };
}

const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Shorten to roughly `width`, going by Inter's average letter. */
function clip(text: string, width: number, size: number): string {
  const room = Math.floor(width / (size * 0.56));
  const letters = [...text];
  return letters.length <= room ? text : `${letters.slice(0, Math.max(1, room - 1)).join("")}…`;
}

/** Everything but the screenshot. `hole` cuts the screen out of the window. */
export function chromeSvg(device: Device, finish: Finish, hole: string, gradientId: string): { defs: string; shapes: string } {
  const { body, chrome, cornerSmoothing } = device;
  const { kind, bar, scale: u, url } = chrome!;
  const c = PALETTE[finish.id] ?? PALETTE["light"]!;
  const outline = squirclePath(0, 0, body.width, body.height, body.cornerRadius, cornerSmoothing);
  const cy = bar / 2;
  const line = Math.max(1, u);
  const out: string[] = [`<path d="${outline}${hole}" fill="url(#${gradientId})" fill-rule="evenodd"/>`];

  const dot = 6 * u;
  const first = 20 * u;
  ["#ff6159", "#ffbd2e", "#28c941"].forEach((color, i) =>
    out.push(`<circle cx="${fmt(first + i * 20 * u)}" cy="${fmt(cy)}" r="${fmt(dot)}" fill="${color}"/>`),
  );

  if (kind === "browser") {
    const stroke = `fill="none" stroke="${c.ink}" stroke-width="${fmt(1.8 * u)}" stroke-linecap="round" stroke-linejoin="round"`;
    const chevron = (x: number, dir: 1 | -1, opacity: number) =>
      `<path d="M${fmt(x - dir * 2.75 * u)} ${fmt(cy - 5.5 * u)}l${fmt(dir * 5.5 * u)} ${fmt(5.5 * u)}l${fmt(-dir * 5.5 * u)} ${fmt(5.5 * u)}" ${stroke} stroke-opacity="${opacity}"/>`;
    const left = first + 2 * 20 * u + dot;
    // Narrow windows drop the controls, then the address field, before anything overlaps.
    const roomy = body.width > 620 * u;
    if (roomy) out.push(chevron(left + 32 * u, -1, 0.85), chevron(left + 62 * u, 1, 0.35));
    const start = left + (roomy ? 92 : 22) * u;
    const end = body.width - (roomy ? start : 16 * u);
    const fieldWidth = Math.min(roomy ? 680 * u : Infinity, end - start);
    if (fieldWidth > 60 * u) {
      const h = 32 * u;
      const x = roomy ? (body.width - fieldWidth) / 2 : start;
      out.push(
        `<rect x="${fmt(x)}" y="${fmt(cy - h / 2)}" width="${fmt(fieldWidth)}" height="${fmt(h)}" rx="${fmt(9 * u)}" fill="${c.field}" stroke="${c.hairline}" stroke-opacity=".07" stroke-width="${fmt(line)}"/>`,
      );
      if (url) {
        const size = 14 * u;
        out.push(
          `<text x="${fmt(x + fieldWidth / 2)}" y="${fmt(cy + size * 0.36)}" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-weight="500" font-size="${fmt(size)}" fill="${c.ink}">${escapeXml(clip(url, fieldWidth - 28 * u, size))}</text>`,
        );
      }
    }
    if (roomy) {
      const x = body.width - 28 * u;
      const s = 5.5 * u;
      out.push(`<path d="M${fmt(x - s)} ${fmt(cy)}h${fmt(2 * s)}M${fmt(x)} ${fmt(cy - s)}v${fmt(2 * s)}" ${stroke} stroke-opacity=".85"/>`);
    }
  }

  out.push(`<rect y="${fmt(bar - line)}" width="${fmt(body.width)}" height="${fmt(line)}" fill="${c.hairline}" fill-opacity=".08"/>`);
  // Inside the edge, so the image keeps its size and the line stays crisp.
  const half = line / 2;
  const inner = squirclePath(half, half, body.width - line, body.height - line, Math.max(0, (body.cornerRadius as number) - half), cornerSmoothing);
  out.push(`<path d="${inner}" fill="none" stroke="${c.line}" stroke-opacity="${c.lineOpacity}" stroke-width="${fmt(line)}"/>`);

  const stops = finish.edgeGradient.map((s) => `<stop offset="${fmt(s.at)}" stop-color="${s.color}"/>`).join("");
  return {
    defs: `<linearGradient id="${gradientId}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${fmt(bar)}">${stops}</linearGradient>`,
    shapes: out.join(""),
  };
}
