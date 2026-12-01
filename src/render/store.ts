import { backgroundSvg, parseBackground, type Background } from "./background.js";
import { fmt } from "./squircle.js";

/** Width of a line of text at a given size. */
export type Measure = (text: string, size: number, font: string, weight: number) => number;

export interface TitleOptions {
  text: string;
  /** Font family. Inter by default. */
  font?: string;
  color?: string;
  /** Largest size in px. Long titles shrink from here. */
  size?: number;
  weight?: number;
}

export interface Label {
  text: string;
  /** Center of the line. */
  x: number;
  /** Baseline. */
  y: number;
  size: number;
  font: string;
  weight: number;
  color: string;
  letterSpacing: number;
}

export interface StoreLayout {
  /** Background and headline. */
  svg: string;
  /** Background alone, for callers that draw the text themselves. */
  backgroundSvg: string;
  labels: Label[];
  /** Where the device has to fit. */
  area: { x: number; y: number; width: number; height: number };
  lines: string[];
}

export const DEFAULT_STORE_BACKGROUND = "#eef1f6";
const MAX_LINES = 3;

const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Dark or light text, whichever reads better against every color behind it. */
export function readableOn(bg: Background): string {
  const worst = (text: number) =>
    Math.min(...bg.stops.map((s) => {
      const l = luminance(s.color);
      return (Math.max(l, text) + 0.05) / (Math.min(l, text) + 0.05);
    }));
  return worst(luminance("#111318")) >= worst(1) ? "#111318" : "#ffffff";
}

/** Places a line may break, for scripts with and without spaces. */
function pieces(text: string): string[] {
  const words = text.split(/(?<=\s)/u).filter(Boolean);
  return words.flatMap((word) => {
    if (!/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}]/u.test(word)) return [word];
    const parts = [...new Intl.Segmenter(undefined, { granularity: "word" }).segment(word)].map((s) => s.segment);
    // Closing punctuation never starts a line.
    return parts.reduce<string[]>((out, p) => {
      if (out.length && /^[\p{Pe}\p{Pf}\p{Po}ー々]+\s*$/u.test(p)) out[out.length - 1] += p;
      else out.push(p);
      return out;
    }, []);
  });
}

export function wrap(text: string, fits: (line: string) => boolean): string[] {
  return text.split(/\r?\n/).flatMap((paragraph) => {
    const lines: string[] = [];
    let line = "";
    for (const piece of pieces(paragraph.trim())) {
      if (line && !fits((line + piece).trim())) {
        lines.push(line.trim());
        line = piece;
      } else line += piece;
    }
    return [...lines, line.trim()].filter(Boolean);
  });
}

/** Even out line lengths so a headline never ends on one stray word. */
function balance(text: string, width: number, measure: (s: string) => number): string[] {
  const natural = wrap(text, (l) => measure(l) <= width);
  if (natural.length < 2) return natural;
  let lo = 0;
  let hi = width;
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    const lines = wrap(text, (l) => measure(l) <= mid);
    if (lines.length <= natural.length && lines.every((l) => measure(l) <= width)) hi = mid;
    else lo = mid;
  }
  return wrap(text, (l) => measure(l) <= hi);
}

/** Lay out a store canvas. Pure: text is measured by the caller. */
export function storeLayout(
  canvas: { width: number; height: number },
  options: { background?: string; padding?: number; title?: TitleOptions; wideShot?: boolean },
  measure: Measure,
): StoreLayout {
  const { width, height } = canvas;
  const background = parseBackground(options.background ?? DEFAULT_STORE_BACKGROUND);
  if (!background) throw new Error("Store images can't be transparent. Choose a background color or gradient.");
  const bg = backgroundSvg(background, width, height, "ob-store-bg");
  const short = Math.min(width, height);
  const pad = Math.round(options.padding ?? short * 0.08);
  if (!(pad >= 0 && pad < short * 0.45)) throw new Error(`Padding of ${pad} px leaves no room on a ${width} x ${height} canvas.`);
  // A wide banner has no height to spare for an upright device under a headline.
  const beside = width / height > 1.9 && !options.wideShot;

  const text = options.title?.text.trim();
  let area = { x: pad, y: pad, width: width - 2 * pad, height: height - 2 * pad };
  let lines: string[] = [];
  let labels: Label[] = [];
  if (text) {
    const { font = "Inter", weight = 700, color = readableOn(background), size: largest = short * (beside ? 0.13 : 0.082) } = options.title!;
    if (!/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(color)) throw new Error(`Can't read title color "${color}". Use a hex color such as #111318.`);
    const room = beside ? width * 0.5 - pad * 1.5 : width - 2 * Math.max(pad, width * 0.07);
    let size = largest;
    const set = () => balance(text, room, (s) => measure(s, size, font, weight));
    lines = set();
    // Scripts without spaces read best broken at a comma, even slightly smaller.
    const clauses = text.split(/(?<=[、。，！？])/u).filter(Boolean);
    if (lines.length > 1 && clauses.length > 1 && clauses.length <= MAX_LINES) {
      const need = Math.max(...clauses.map((c) => measure(c, size, font, weight)));
      const shrunk = size * Math.min(1, (room / need) * 0.999);
      if (shrunk >= largest * 0.75) {
        size = shrunk;
        lines = clauses;
      }
    }
    const widest = () => Math.max(...lines.map((l) => measure(l, size, font, weight)));
    while ((lines.length > MAX_LINES || widest() > room) && size > largest * 0.45) {
      size *= 0.94;
      lines = set();
    }
    if (widest() > room || lines.length > MAX_LINES + 2)
      throw new Error(`The title is too long for a ${width} x ${height} canvas: "${text}"`);
    const lead = size * 1.16;
    const block = lead * lines.length;
    const x = beside ? pad * 1.5 + room / 2 : width / 2;
    const top = beside ? (height - block) / 2 : Math.max(pad, height * 0.045);
    labels = lines.map((l, i) => ({ text: l, x, y: top + i * lead + size * 0.95, size, font, weight, color, letterSpacing: size * -0.018 }));
    area = beside
      ? { x: width * 0.5, y: pad * 0.6, width: width * 0.5 - pad, height: height - pad * 1.2 }
      : { x: pad, y: top + block + size * 0.55, width: width - 2 * pad, height: height - (top + block + size * 0.55) - pad };
    if (area.height < height * 0.25) throw new Error(`The title leaves no room for the screenshot on a ${width} x ${height} canvas.`);
  }
  const draw = (body: string) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs>${bg.defs}</defs>${bg.rect}${body}</svg>`;
  const spans = labels
    .map(
      (l) =>
        `<text x="${fmt(l.x)}" y="${fmt(l.y)}" text-anchor="middle" font-family="${escapeXml(l.font)}, Inter" font-weight="${l.weight}" font-size="${fmt(l.size)}" letter-spacing="${fmt(l.letterSpacing)}" fill="${l.color}">${escapeXml(l.text)}</text>`,
    )
    .join("");
  return {
    svg: draw(spans),
    backgroundSvg: draw(""),
    labels,
    area,
    lines,
  };
}
