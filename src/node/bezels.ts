import { readdir } from "node:fs/promises";
import path from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import { parseBackground, backgroundSvg } from "../render/background.js";
import { Resvg } from "@resvg/resvg-js";

export interface Screen {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Bezel {
  file: string;
  width: number;
  height: number;
  screen: Screen;
  /** 255 where a screenshot may show or hide under the bezel, 0 outside the device. */
  inside: Buffer;
}

/** Find the see-through screen: the largest clear area the bezel closes off from the edge. */
export function findScreen(alpha: Uint8Array, width: number, height: number): { screen: Screen; inside: Buffer } | undefined {
  const inside = Buffer.alloc(width * height, 255);
  const stack: number[] = [];
  const spread = (start: number, limit: number, visit: (i: number) => void, seen: (i: number) => boolean) => {
    stack.push(start);
    visit(start);
    while (stack.length) {
      const i = stack.pop()!;
      const x = i % width;
      const next = [x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1, i - width, i + width];
      for (const j of next)
        if (j >= 0 && j < alpha.length && alpha[j]! < limit && !seen(j)) {
          visit(j);
          stack.push(j);
        }
    }
  };
  // Soft edges and shadows around the device count as outside.
  const outside = (i: number) => {
    if (alpha[i]! < 255 && inside[i]) spread(i, 255, (j) => (inside[j] = 0), (j) => inside[j] === 0);
  };
  for (let x = 0; x < width; x++) {
    outside(x);
    outside((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    outside(y * width);
    outside(y * width + width - 1);
  }

  const taken = new Uint8Array(alpha.length);
  let best: (Screen & { area: number }) | undefined;
  for (let i = 0; i < alpha.length; i++) {
    if (alpha[i]! >= 128 || taken[i] || !inside[i]) continue;
    let [x0, y0, x1, y1, area] = [width, height, 0, 0, 0];
    spread(
      i,
      128,
      (j) => {
        taken[j] = 1;
        area++;
        const x = j % width;
        const y = (j - x) / width;
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      },
      (j) => taken[j] === 1 || inside[j] === 0,
    );
    if (!best || area > best.area) best = { x: x0, y: y0, width: x1 - x0 + 1, height: y1 - y0 + 1, area };
  }
  if (!best || best.area < alpha.length * 0.05) return undefined;
  const { area: _, ...screen } = best;
  return { screen, inside };
}

export async function readBezel(file: string): Promise<Bezel | undefined> {
  const { data, info } = await sharp(file).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  const found = findScreen(data, info.width, info.height);
  return found && { file, width: info.width, height: info.height, ...found };
}

export interface BezelMatch {
  bezel: Bezel;
  /** Turn the bezel a quarter turn counter-clockwise. */
  turned: boolean;
  /** Other bezels that fit as well. */
  others: string[];
}

export interface BezelOptions {
  background?: string | undefined;
  padding?: number | undefined;
  shadow?: boolean | undefined;
}

const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

/** A folder of bezel PNGs the user supplied. */
export class BezelFolder {
  private bezels: Promise<Bezel[]> | undefined;
  constructor(readonly dir: string) {}

  load(): Promise<Bezel[]> {
    return (this.bezels ??= (async () => {
      const files = await readdir(this.dir, { recursive: true }).catch(() => {
        throw new Error(`No such bezel folder: ${this.dir}`);
      });
      const pngs = files.filter((f) => /\.png$/i.test(f) && !path.basename(f).startsWith(".")).sort();
      const read: Bezel[] = [];
      for (const f of pngs) {
        const bezel = await readBezel(path.join(this.dir, f)).catch(() => undefined);
        if (bezel) read.push(bezel);
      }
      if (read.length === 0)
        throw new Error(
          pngs.length
            ? `None of the ${pngs.length} PNGs in ${this.dir} has a transparent screen closed in by a bezel.`
            : `No PNG bezels in ${this.dir}.`,
        );
      return read;
    })());
  }

  /** Match by resolution, then shape. `device` and `finish` narrow by file name. */
  async match(shot: { width: number; height: number }, device?: string, finish?: string): Promise<BezelMatch> {
    const all = await this.load();
    const named = (b: Bezel) => {
      const name = words(path.relative(this.dir, b.file));
      return [...words(device ?? ""), ...words(finish ?? "")].every((w) => name.includes(w));
    };
    const pool = all.filter(named);
    if (pool.length === 0)
      throw new Error(`No bezel in ${this.dir} is named for ${[device, finish].filter(Boolean).join(" ")}.`);
    const scored = pool.flatMap((bezel) =>
      [false, true].flatMap((turned) => {
        const { width, height } = bezel.screen;
        const [w, h] = turned ? [height, width] : [width, height];
        const exact = Math.abs(w - shot.width) <= 2 && Math.abs(h - shot.height) <= 2;
        const shape = Math.abs(w / h / (shot.width / shot.height) - 1);
        return exact || shape <= 0.01 ? [{ bezel, turned, score: exact ? 0 : 1 + Math.abs(Math.log(w / shot.width)) }] : [];
      }),
    );
    scored.sort((a, b) => a.score - b.score || Number(a.turned) - Number(b.turned) || a.bezel.file.length - b.bezel.file.length);
    const best = scored[0];
    if (!best) {
      const sizes = [...new Set(pool.map((b) => `${b.screen.width} x ${b.screen.height}`))].slice(0, 6);
      throw new Error(`No bezel in ${this.dir} fits a ${shot.width} x ${shot.height} screenshot. Their screens are ${sizes.join(", ")}.`);
    }
    return {
      bezel: best.bezel,
      turned: best.turned,
      others: scored.slice(1).filter((s) => s.score === best.score && s.bezel !== best.bezel).map((s) => s.bezel.file),
    };
  }
}

/** Put a screenshot under a bezel. The bezel's own pixels are left as they are. */
export async function compositeBezel(input: string | Buffer, match: BezelMatch, options: BezelOptions = {}): Promise<Buffer> {
  const { bezel, turned } = match;
  const { width, height, screen } = bezel;
  // Work with the bezel as it is, and turn the finished picture.
  let shot = sharp(input).rotate();
  if (turned) shot = sharp(await shot.png({ compressionLevel: 1 }).toBuffer()).rotate(90);
  const size = { width: screen.width, height: screen.height };
  const sized = await shot.resize(size.width, size.height, { fit: "fill" }).toColourspace("srgb").ensureAlpha().raw({ depth: "uchar" }).toBuffer();
  for (let y = 0; y < size.height; y++)
    for (let x = 0; x < size.width; x++)
      if (!bezel.inside[(y + screen.y) * width + x + screen.x]) sized[(y * size.width + x) * 4 + 3] = 0;
  let framed = await sharp({ create: { width, height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: sized, raw: { ...size, channels: 4 }, left: screen.x, top: screen.y }, { input: bezel.file }])
    .png({ compressionLevel: 1 })
    .toBuffer();
  if (turned) framed = await sharp(framed).rotate(-90).png({ compressionLevel: 1 }).toBuffer();

  const box = turned ? { width: height, height: width } : { width, height };
  const background = parseBackground(options.background);
  const unit = Math.min(box.width, box.height);
  const blur = unit * 0.04;
  const drop = Math.round(unit * 0.035);
  const wanted = options.padding ?? (background ? unit * 0.1 : 0);
  const pad = Math.round(Math.max(wanted, options.shadow ? blur * 3 + drop : 0));
  const full = { width: box.width + 2 * pad, height: box.height + 2 * pad };
  if (pad === 0 && !background) return sharp(framed).png({ compressionLevel: 6 }).toBuffer();

  const layers: OverlayOptions[] = [];
  if (background) {
    const { defs, rect } = backgroundSvg(background, full.width, full.height, "bg");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${full.width}" height="${full.height}"><defs>${defs}</defs>${rect}</svg>`;
    layers.push({ input: new Resvg(svg, { font: { loadSystemFonts: false } }).render().asPng() });
  }
  if (options.shadow) {
    const solid = await sharp(framed).extractChannel(3).raw().toBuffer();
    const padded = Buffer.alloc(full.width * full.height);
    for (let y = 0; y < box.height; y++) solid.copy(padded, (y + pad + drop) * full.width + pad, y * box.width, (y + 1) * box.width);
    const alpha = await sharp(padded, { raw: { ...full, channels: 1 } }).blur(blur).extractChannel(0).raw().toBuffer();
    const black = Buffer.alloc(full.width * full.height * 4);
    for (let i = 0; i < full.width * full.height; i++) black[i * 4 + 3] = Math.round(alpha[i]! * 0.3);
    layers.push({ input: black, raw: { ...full, channels: 4 } });
  }
  layers.push({ input: framed, left: pad, top: pad });
  return sharp({ create: { ...full, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(layers).png({ compressionLevel: 6 }).toBuffer();
}

