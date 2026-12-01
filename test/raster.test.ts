import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { sampleScreen } from "../scripts/sample-screen.js";
import { detectDevice, getDevice } from "../src/detect.js";
import { genericDevice } from "../src/generic.js";
import { planJobs, runJobs } from "../src/node/batch.js";
import { frame, frameDetailed } from "../src/node/frame.js";
import { parseBackground } from "../src/render/background.js";
import { insetRadius, squirclePath } from "../src/render/squircle.js";
import { layout, renderSvg, type RenderOptions } from "../src/render/svg.js";

vi.setConfig({ testTimeout: 30_000 });

const png = (svg: string) => new Resvg(svg, { font: { loadSystemFonts: false } }).render().asPng();
const shot = (w: number, h: number) => png(sampleScreen(w, h));
const device = getDevice("iphone-17-pro")!;
const pixels = async (b: Buffer) => sharp(b).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const at = async (b: Buffer, x: number, y: number) => {
  const { data, info } = await pixels(b);
  return [...data.subarray((y * info.width + x) * 4, (y * info.width + x) * 4 + 4)];
};

describe("frame", () => {
  it.each<[string, RenderOptions]>([
    ["plain", {}],
    ["shadow", { shadow: true }],
    ["background", { background: "#6d8bff,#c9a7ff" }],
    ["landscape", { landscape: true, background: "#fff" }],
  ])("matches the SVG renderer: %s", async (_, options) => {
    const [w, h] = options.landscape ? [2622, 1206] : [1206, 2622];
    const input = shot(w!, h!);
    const { landscape: _l, ...rest } = options;
    const a = await pixels(await frame({ input, device: device.id, ...(rest as object) }));
    const src = `data:image/png;base64,${input.toString("base64")}`;
    const b = await pixels(png(renderSvg(device, { ...options, src })));
    expect([a.info.width, a.info.height]).toEqual([b.info.width, b.info.height]);
    let off = 0;
    for (let i = 0; i < a.data.length; i += 4) {
      // Color only means something where the pixel is mostly there.
      const solid = a.data[i + 3]! > 127;
      const d = Math.max(Math.abs(a.data[i + 3]! - b.data[i + 3]!), ...(solid ? [0, 1, 2].map((k) => Math.abs(a.data[i + k]! - b.data[i + k]!)) : []));
      if (d > 24) off++;
    }
    expect(off / (a.data.length / 4)).toBeLessThan(0.0005);
  });

  it("is transparent outside the device and solid inside it", async () => {
    const out = await frame({ input: shot(1206, 2622), device: device.id });
    const { data, info } = await pixels(out);
    expect(data[3]).toBe(0);
    const { body } = layout(device);
    // No see-through seam anywhere along a line across the middle of the body.
    const y = Math.round(info.height / 2);
    for (let x = body.x + 1; x < body.x + body.width - 1; x++) expect(data[(y * info.width + x) * 4 + 3]).toBe(255);
  });

  it("leaves no seam between screenshot and border on any background", async () => {
    const white = png(`<svg xmlns="http://www.w3.org/2000/svg" width="1206" height="2622"><rect width="1206" height="2622" fill="#fff"/></svg>`);
    const { data, info } = await pixels(await frame({ input: white, device: device.id, background: "#ff0000", padding: 40 }));
    const { body } = layout(device, { padding: 40 });
    // Everything from the middle of the metal edge inward, corners included.
    const inside = await pixels(
      png(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${info.width}" height="${info.height}"><path d="${squirclePath(body.x + 23, body.y + 23, body.width - 46, body.height - 46, insetRadius(device.body.cornerRadius, 23), 0.6, device.screenCornerRadius)}"/></svg>`,
      ),
    );
    let red = 0;
    for (let i = 0; i < data.length; i += 4) if (inside.data[i + 3] === 255 && data[i]! - data[i + 1]! > 12) red++;
    expect(red).toBe(0);
  });

  it("keeps the screenshot's pixels untouched", async () => {
    const input = shot(1206, 2622);
    const { screen } = layout(device);
    expect(await at(await frame({ input, device: device.id }), screen.x + 600, screen.y + 1500)).toEqual(await at(input, 600, 1500));
  });

  it("reads JPEG and turns by EXIF", async () => {
    const turned = await sharp(shot(2622, 1206)).jpeg().withMetadata({ orientation: 6 }).toBuffer();
    expect((await frameDetailed({ input: turned })).detection.landscape).toBe(false);
  });

  it("scales a smaller screenshot up to the named device", async () => {
    const out = await sharp(await frame({ input: shot(603, 1311), device: "iphone-17-pro" })).metadata();
    const box = layout(device);
    expect([out.width, out.height]).toEqual([box.width, box.height]);
  });

  it("refuses a landscape request for a portrait shot", async () => {
    await expect(frame({ input: shot(1206, 2622), landscape: true })).rejects.toThrow(/portrait/);
  });
});

describe("uneven corners", () => {
  it.each([false, true])("masks each corner by its own radius (turned: %s)", async (turned) => {
    const duo = getDevice("iphone-duo-outer")!;
    const [w, h] = turned ? [2034, 1398] : [1398, 2034];
    const white = png(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#fff"/></svg>`);
    const out = await frame({ input: white, device: duo.id });
    const { screen } = layout(duo, { landscape: turned });
    const lit = async (right: boolean, bottom: boolean) =>
      (await at(out, screen.x + (right ? w - 30 : 30), screen.y + (bottom ? h - 30 : 30)))[0]! > 200;
    // The hinge edge has tight corners: left when upright, bottom when turned.
    expect([await lit(false, false), await lit(true, false), await lit(true, true), await lit(false, true)]).toEqual(
      turned ? [false, false, true, true] : [true, false, false, true],
    );
  });
});

describe("generic frames", () => {
  it.each(["generic-phone", "generic-tablet", "generic-laptop", "generic-desktop"] as const)("%s fits any shape", (id) => {
    for (const [w, h] of [[390, 844], [844, 390], [1000, 1000], [3840, 1080], [320, 4000]] as const) {
      const d = genericDevice(id, w, h, { cutout: "notch" });
      const landscape = d.screen.width !== w;
      const svg = renderSvg(d, { landscape });
      expect(svg).not.toMatch(/NaN|Infinity|undefined/);
      const box = layout(d, { landscape });
      expect(box.screen.x + w).toBeLessThanOrEqual(box.width);
      expect(box.screen.y + h).toBeLessThanOrEqual(box.height);
    }
  });
});

describe("frameless", () => {
  const input = shot(1206, 2622);
  it("is the screen alone, with a shadow and no cutout", async () => {
    const out = await frame({ input, device: device.id, style: "frameless" });
    const { screen, body, width } = layout(device, { style: "frameless" });
    expect(body).toMatchObject({ width: 1206, height: 2622 });
    expect(width).toBeGreaterThan(1206);
    // Where the island would be.
    expect(await at(out, screen.x + 603, screen.y + 90)).toEqual(await at(input, 603, 90));
    expect((await at(out, screen.x + 603, screen.y + 2622 + 20))[3]).toBeGreaterThan(20);
  });
  it("can go without the shadow, at exactly the screenshot's size", async () => {
    const out = await frame({ input, device: device.id, style: "frameless", shadow: false });
    expect(await sharp(out).metadata()).toMatchObject({ width: 1206, height: 2622 });
    expect((await at(out, 2, 2))[3]).toBe(0);
  });
  it("takes a radius, and evens out uneven corners", () => {
    expect(layout(device, { style: "frameless", radius: 40 }).screen.cornerRadius).toEqual([40, 40, 40, 40]);
    expect(layout(getDevice("iphone-duo-outer")!, { style: "frameless" }).screen.cornerRadius).toEqual([177, 177, 177, 177]);
    expect(layout(getDevice("macbook-air-13")!, { style: "frameless" }).screen.cornerRadius).toEqual([20, 20, 20, 20]);
  });
});

describe("window frames", () => {
  it.each(["generic-browser", "generic-window"] as const)("%s adds a bar above an untouched screenshot", async (id) => {
    const input = shot(1440, 900);
    const out = await frame({ input, device: id });
    const meta = await sharp(out).metadata();
    expect(meta.width).toBe(1440);
    expect(await at(out, 700, meta.height! - 900 + 450)).toEqual(await at(input, 700, 450));
    for (const [x, y] of [[0, 0], [1439, 0], [0, meta.height! - 1], [1439, meta.height! - 1]] as const) expect((await at(out, x, y))[3]).toBe(0);
  });
  it("writes the URL, escaped and clipped", () => {
    const svg = renderSvg(genericDevice("generic-browser", 1440, 900, { url: `<b>&"${"x".repeat(500)}` }));
    expect(svg).toContain("&lt;b&gt;&amp;&quot;xxx");
    expect(svg).toContain("…</text>");
    expect(svg.length).toBeLessThan(8000);
  });
  it("draws the URL in the bundled font", async () => {
    const draw = (url?: string) => frame({ input: shot(1440, 900), device: "generic-browser", ...(url && { url }) });
    const [a, b] = [await pixels(await draw()), await pixels(await draw("openbezels.dev"))];
    let changed = 0;
    for (let i = 0; i < a.data.length; i++) if (Math.abs(a.data[i]! - b.data[i]!) > 40) changed++;
    expect(changed).toBeGreaterThan(500);
  });
  it("draws no text without a URL", () => expect(renderSvg(genericDevice("generic-window", 800, 600))).not.toContain("<text"));
  it.each([[200, 120], [390, 844], [5120, 1440]])("fits %i x %i", (w, h) => {
    const svg = renderSvg(genericDevice("generic-browser", w, h, { url: "example.com" }));
    expect(svg).not.toMatch(/NaN|Infinity|undefined|="-/);
  });
  it("is never picked automatically", () => expect(detectDevice(2880, 1600).device.chrome).toBeUndefined());
});

describe("parseBackground", () => {
  it("reads every form", () => {
    expect(parseBackground("transparent")).toBeUndefined();
    expect(parseBackground("#ABC")!.stops).toEqual([{ at: 0, color: "#aabbcc" }]);
    expect(parseBackground("#000, #fff")!.stops).toHaveLength(2);
    expect(parseBackground("linear-gradient(45deg, #000, #888, #fff)")).toMatchObject({ angle: 45, stops: [{ at: 0 }, { at: 0.5 }, { at: 1 }] });
    expect(parseBackground("gradient")!.stops).toHaveLength(2);
  });
  it.each(["red", "#12", "45deg", "45deg,#fff", 'url("x")'])("rejects %s", (v) => expect(() => parseBackground(v)).toThrow(/Can't read background/));
});

describe("batch", () => {
  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(path.join(tmpdir(), "openbezels-"));
    mkdirSync(path.join(dir, "in/de-DE"), { recursive: true });
    const s = shot(120, 260);
    for (const f of ["a.png", "b.PNG", "de-DE/a.png"]) writeFileSync(path.join(dir, "in", f), s);
    writeFileSync(path.join(dir, "in/notes.txt"), "hi");
    writeFileSync(path.join(dir, "in/.hidden.png"), s);
  });
  const rel = async (out?: string) => (await planJobs(path.join(dir, "in"), out)).map((j) => path.relative(dir, j.output));

  it("keeps names and folders, skips the rest", async () => {
    expect(await rel(path.join(dir, "out"))).toEqual(["out/a.png", "out/b.png", "out/de-DE/a.png"]);
    expect(await rel()).toEqual(["in-framed/a.png", "in-framed/b.png", "in-framed/de-DE/a.png"]);
  });
  it("doesn't frame its own output", async () => {
    const out = path.join(dir, "in/framed");
    await runJobs(await planJobs(path.join(dir, "in"), out), {});
    expect(readdirSync(out).sort()).toEqual(["a.png", "b.png", "de-DE"]);
    expect(await planJobs(path.join(dir, "in"), out)).toHaveLength(3);
  });
  it("separates files that differ only by extension", async () => {
    writeFileSync(path.join(dir, "in/a.jpg"), await sharp(shot(120, 260)).jpeg().toBuffer());
    expect(await rel(path.join(dir, "out"))).toEqual(["out/a-jpg.png", "out/a-png.png", "out/b.png", "out/de-DE/a.png"]);
  });
  it("never overwrites a screenshot", async () => {
    await expect(planJobs(path.join(dir, "in"), path.join(dir, "in"))).rejects.toThrow(/overwrite/);
  });
  it("names a single output next to the input", async () => {
    expect((await planJobs(path.join(dir, "in/a.png")))[0]!.output).toBe(path.join(dir, "in/a_framed.png"));
  });
  it("carries on past a broken image", async () => {
    writeFileSync(path.join(dir, "in/broken.png"), "not an image");
    const out = await runJobs(await planJobs(path.join(dir, "in"), path.join(dir, "out")), {});
    expect(out.filter((o) => o.error)).toHaveLength(1);
    expect(existsSync(path.join(dir, "out/de-DE/a.png"))).toBe(true);
  });
  it("explains an empty folder and a missing path", async () => {
    mkdirSync(path.join(dir, "empty"));
    await expect(planJobs(path.join(dir, "empty"))).rejects.toThrow(/No PNG/);
    await expect(planJobs(path.join(dir, "nope"))).rejects.toThrow(/No such/);
  });
});

it("package version matches", async () => {
  const { VERSION } = await import("../src/version.js");
  expect(VERSION).toBe(JSON.parse(readFileSync("package.json", "utf8")).version);
});
