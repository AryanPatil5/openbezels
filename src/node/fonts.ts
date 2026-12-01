import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import type { Measure, TitleOptions } from "../render/store.js";

const file = (name: string) => fileURLToPath(new URL(`../../fonts/${name}`, import.meta.url));

/** resvg font setup that draws the same text on every machine. */
export const FONTS = {
  fontFiles: [file("Inter-Medium.ttf"), file("Inter-Bold.ttf")],
  loadSystemFonts: false,
  defaultFontFamily: "Inter",
};

type FontSetup = typeof FONTS;

/** Scripts Inter has letters for. Emoji and everything else come from the system. */
const beyondInter = /[^\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}\p{Script=Common}\p{Script=Inherited}]|\p{Extended_Pictographic}/u;
const fullWidth = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Extended_Pictographic}]/u;

const isFile = (font: string) => /\.(ttf|otf|ttc)$/i.test(font);

const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Where the ink of some text lands, or undefined for none. */
function ink(text: string, size: number, family: string, weight: number, font: FontSetup) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><text y="50" font-family="${escapeXml(family)}" font-weight="${weight}" font-size="${size}" letter-spacing="${size * -0.018}">${escapeXml(text)}</text></svg>`;
  return new Resvg(svg, { font }).getBBox();
}

/** A font without a letter draws its placeholder, so compare with a code point nobody assigns. */
function lacks(letter: string, family: string, weight: number, font: FontSetup): boolean {
  const drawn = ink(letter, 100, family, weight, font);
  if (!drawn || drawn.width <= 0) return true;
  const blank = ink("\u{10FFFD}", 100, family, weight, font);
  return blank !== undefined && (["x", "y", "width", "height"] as const).every((k) => Math.abs(drawn[k] - blank[k]) < 0.01);
}

export interface TitleFont {
  setup: FontSetup;
  measure: Measure;
  title: TitleOptions;
  /** Throws when no font on this machine has the letters. */
  check(): void;
}

/** Work out which fonts a title needs. System fonts are slow to load, so only when asked for. */
export function titleFont(title: TitleOptions): TitleFont {
  const wanted = title.font ?? "Inter";
  const cache = new Map<string, number>();
  // Widths scale with size, so one measurement per string is enough.
  const exact = (setup: FontSetup, family: string): Measure => (text, size, _font, weight) => {
    const key = `${weight}|${text}`;
    let unit = cache.get(key);
    if (unit === undefined) cache.set(key, (unit = (ink(text, 100, family, weight, setup)?.width ?? 0) / 100));
    return unit * size;
  };

  if (isFile(wanted)) {
    if (!existsSync(wanted)) throw new Error(`No such font file: ${wanted}`);
    // resvg falls back to the default family, which is the only one it can load.
    const setup = { fontFiles: [wanted], loadSystemFonts: false, defaultFontFamily: "" };
    const check = () => {
      const missing = [...new Set(title.text)].filter((c) => /\S/u.test(c) && lacks(c, "", title.weight ?? 700, setup));
      if (missing.length) throw new Error(`The font ${wanted} has no letters for "${missing.join("")}" in the title.`);
    };
    return { setup, measure: exact(setup, ""), title: { ...title, font: "" }, check };
  }

  const family = wanted.toLowerCase() === "inter";
  if (family && !beyondInter.test(title.text))
    return { setup: FONTS, measure: exact(FONTS, "Inter"), title: { ...title, font: "Inter" }, check: () => {} };

  const setup = { ...FONTS, loadSystemFonts: true };
  // Loading every system font per measurement takes seconds, so go by letter
  // widths, a little on the wide side.
  const measure: Measure = (text, size) =>
    [...text].reduce((sum, ch) => sum + (fullWidth.test(ch) ? 1.02 : ch === " " ? 0.3 : /[A-Z\p{Lu}mwMW@]/u.test(ch) ? 0.78 : 0.62), 0) * size;
  const check = () => {
    // One letter stands for the script: each look at the system fonts takes a while.
    const probe = [...title.text].find((c) => (family ? beyondInter.test(c) : /\p{L}/u.test(c)));
    if (probe && lacks(probe, wanted, title.weight ?? 700, setup))
      throw new Error(`No font on this machine has the letters in "${title.text}". Pass one with --title-font <file.ttf>.`);
  };
  return { setup, measure, title: { ...title, font: wanted }, check };
}
