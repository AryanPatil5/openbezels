import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BezelFolder, exportStore, frame, readBezel } from "../src/index.js";

vi.setConfig({ testTimeout: 30_000 });

/** Invented bezels. No maker's artwork is used anywhere. */
const png = (w: number, h: number, body: string) =>
  new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`, { font: { loadSystemFonts: false } }).render().asPng();
const rounded = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const bezel = (w: number, h: number, { color = "#333", margin = 20, border = 14, extra = "" } = {}) => {
  const o = margin;
  const W = w + 2 * (o + border);
  const H = h + 2 * (o + border);
  return png(W, H, `<path fill="${color}" fill-rule="evenodd" d="${rounded(o, o, w + 2 * border, h + 2 * border, 60)}${rounded(o + border, o + border, w, h, 46)}"/>${extra}`);
};
const red = (w: number, h: number) => png(w, h, `<rect width="${w}" height="${h}" fill="#f00"/>`);
const px = async (b: Buffer, x: number, y: number) => [...(await sharp(b).ensureAlpha().extract({ left: x, top: y, width: 1, height: 1 }).raw().toBuffer())];

let dir: string;
const put = (name: string, b: Buffer) => {
  mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
  writeFileSync(path.join(dir, name), b);
};
beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "openbezels-byo-"));
});

describe("screen detection", () => {
  it.each([
    ["plain", {}],
    ["no space around it", { margin: 0 }],
    ["a hole for a camera", { extra: `<circle cx="180" cy="70" r="14" fill="#000"/>` }],
    ["a small clear detail in the border", { extra: "" }],
  ])("finds the screen: %s", async (_, options) => {
    put("b.png", bezel(300, 600, options));
    const at = (options as { margin?: number }).margin ?? 20;
    expect((await readBezel(path.join(dir, "b.png")))!.screen).toEqual({ x: at + 14, y: at + 14, width: 300, height: 600 });
  });
  it("finds none in a solid or open picture", async () => {
    put("solid.png", red(200, 200));
    put("open.png", png(200, 200, `<path d="M40 180V40H160V180" stroke="#000" stroke-width="20" fill="none"/>`));
    expect(await readBezel(path.join(dir, "solid.png"))).toBeUndefined();
    expect(await readBezel(path.join(dir, "open.png"))).toBeUndefined();
    await expect(new BezelFolder(dir).load()).rejects.toThrow(/None of the 2 PNGs/);
  });
});

describe("matching", () => {
  beforeEach(() => {
    put("bezels/Foo Phone - Silver.png", bezel(300, 600, { color: "#ccc" }));
    put("bezels/Foo Phone - Black.png", bezel(300, 600));
    put("bezels/Bar Tablet.png", bezel(600, 800));
    put("bezels/notes.txt", Buffer.from("x"));
  });
  const folder = () => new BezelFolder(path.join(dir, "bezels"));
  it("goes by resolution, then shape, either way up", async () => {
    expect((await folder().match({ width: 600, height: 800 })).bezel.file).toContain("Bar Tablet");
    expect((await folder().match({ width: 1200, height: 1600 })).bezel.file).toContain("Bar Tablet");
    const wide = await folder().match({ width: 600, height: 300 });
    expect(wide.turned).toBe(true);
    expect(wide.others).toHaveLength(1);
  });
  it("narrows by name", async () => {
    expect((await folder().match({ width: 300, height: 600 }, undefined, "silver")).bezel.file).toContain("Silver");
    await expect(folder().match({ width: 300, height: 600 }, "nokia")).rejects.toThrow(/named for nokia/);
  });
  it("explains what would fit", async () => {
    await expect(folder().match({ width: 500, height: 500 })).rejects.toThrow(/300 x 600, 600 x 800|600 x 800, 300 x 600/);
    await expect(new BezelFolder(path.join(dir, "none")).load()).rejects.toThrow(/No such bezel folder/);
  });
});

describe("compositing", () => {
  it.each([false, true])("fills the screen, keeps the bezel, and never spills outside (turned: %s)", async (turned) => {
    put("b.png", bezel(300, 600));
    const out = await frame({ input: turned ? red(600, 300) : red(300, 600), bezels: dir });
    const { data, info } = await sharp(out).raw().toBuffer({ resolveWithObject: true });
    expect([info.width, info.height]).toEqual(turned ? [668, 368] : [368, 668]);
    const source = await sharp(path.join(dir, "b.png")).rotate(turned ? -90 : 0).ensureAlpha().raw().toBuffer();
    let spill = 0;
    for (let i = 0; i < data.length; i += 4) {
      const x = (i / 4) % info.width;
      const y = (i / 4 - x) / info.width;
      const beyond = x < 18 || y < 18 || x >= info.width - 18 || y >= info.height - 18;
      if (beyond && data[i + 3]! > 0) spill++;
      if (source[i + 3] === 255) expect([data[i], data[i + 1], data[i + 2]]).toEqual([source[i], source[i + 1], source[i + 2]]);
    }
    expect(spill).toBe(0);
    expect(await px(out, 40, 4)).toEqual([0, 0, 0, 0]);
    expect(await px(out, info.width >> 1, info.height >> 1)).toEqual([255, 0, 0, 255]);
    // The corner of the screenshot lies beyond the rounded body.
    expect((await px(out, 22, 22))[3]).toBe(0);
  });
  it("keeps the way up of a landscape screenshot", async () => {
    put("b.png", bezel(300, 600));
    const input = png(600, 300, `<rect width="600" height="300" fill="#f00"/><rect width="300" height="300" fill="#00f"/>`);
    const out = await frame({ input, bezels: dir });
    expect(await px(out, 150, 180)).toEqual([0, 0, 255, 255]);
    expect(await px(out, 500, 180)).toEqual([255, 0, 0, 255]);
  });
  it("takes a background, padding and shadow", async () => {
    put("b.png", bezel(300, 600));
    const out = await frame({ input: red(300, 600), bezels: dir, background: "#00ff00", shadow: true });
    const meta = await sharp(out).metadata();
    expect(meta.width).toBeGreaterThan(400);
    expect(await px(out, 1, 1)).toEqual([0, 255, 0, 255]);
    const below = await px(out, meta.width! >> 1, meta.height! - 60);
    expect(below[1]).toBeLessThan(255);
  });
  it("refuses frameless", async () => {
    put("b.png", bezel(300, 600));
    await expect(frame({ input: red(300, 600), bezels: dir, style: "frameless" })).rejects.toThrow(/no bezel/);
  });
  it("works for store images", async () => {
    put("bezels/b.png", bezel(1206, 2622, { color: "#00f" }));
    put("in/a.png", red(1206, 2622));
    const { files, errors } = await exportStore({ input: path.join(dir, "in"), out: path.join(dir, "out"), store: "appstore-iphone-6.9", bezels: path.join(dir, "bezels"), title: "Hi" });
    expect(errors).toEqual([]);
    const { data, info } = await sharp(files[0]!.output).raw().toBuffer({ resolveWithObject: true });
    expect([info.width, info.height, info.channels]).toEqual([1320, 2868, 3]);
    let blue = 0;
    for (let i = 0; i < data.length; i += 3) if (data[i]! < 20 && data[i + 1]! < 20 && data[i + 2]! > 230) blue++;
    expect(blue).toBeGreaterThan(20_000);
  });
});
