import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { sampleScreen } from "../scripts/sample-screen.js";
import * as api from "../src/index.js";
import { FRAMEIT_NAMES, frameitKey } from "../src/node/export.js";

vi.setConfig({ testTimeout: 60_000 });

const shot = (w: number, h: number, color?: string) =>
  new Resvg(color ? `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${color}"/></svg>` : sampleScreen(w, h), { font: { loadSystemFonts: false } }).render().asPng();
let dir: string;
const at = (f: string) => path.join(dir, f);
const put = (f: string, w: number, h: number) => {
  mkdirSync(path.dirname(at(f)), { recursive: true });
  writeFileSync(at(f), shot(w, h));
};
beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "openbezels-api-"));
});

describe("core", () => {
  it("reaches no Node module", () => {
    const seen = new Set<string>();
    const visit = (file: string) => {
      if (seen.has(file)) return;
      seen.add(file);
      const text = readFileSync(file, "utf8");
      for (const [, spec] of text.matchAll(/^(?:import|export)(?! type)[^;]*? from "([^"]+)"/gm)) {
        expect(spec, `${file} imports ${spec}`).toMatch(/^\./);
        visit(path.resolve(path.dirname(file), spec!.replace(/\.js$/, ".ts")));
      }
    };
    visit("src/core.ts");
    expect(seen.size).toBeGreaterThan(8);
  });
  it("lists copies, so callers can't change the library", () => {
    api.listDevices().length = 0;
    expect(api.listDevices().length).toBeGreaterThan(10);
  });
});

describe("masks", () => {
  it("describe where the screenshot goes", () => {
    const m = api.getMask(api.getDevice("iphone-17-pro")!);
    expect(m).toMatchObject({ device: "iphone-17-pro", screen: { width: 1206, height: 2622 }, cornerRadius: [186, 186, 186, 186] });
    expect(m.screen.x + m.screen.width).toBeLessThan(m.frame.width);
  });
  it("are written one per device", async () => {
    const files = await api.exportMasks(at("m"));
    expect(files).toHaveLength(api.listDevices().length);
    expect(JSON.parse(readFileSync(at("m/iphone-air.json"), "utf8")).device).toBe("iphone-air");
    await expect(api.exportMasks(at("m"), { devices: ["nokia"] })).rejects.toThrow(/Unknown device/);
  });
});

describe("frameit export", () => {
  it("writes the names, offsets and version frameit reads", async () => {
    const { files } = await api.exportFrameit(at("f"));
    expect(files).toEqual(expect.arrayContaining(["Apple iPhone 17 Pro Cosmic Orange.png", "Apple iPhone Duo Outer Screen Mask.png", "offsets.json"]));
    const { portrait } = JSON.parse(readFileSync(at("f/offsets.json"), "utf8"));
    for (const [id, name] of Object.entries(FRAMEIT_NAMES)) {
      const entry = portrait[frameitKey(name)];
      expect(entry.offset).toMatch(/^\+\d+\+\d+$/);
      const d = api.getDevice(id)!;
      expect(entry.width).toBe(Math.min(d.screen.width, d.screen.height));
      for (const f of d.finishes) expect(files).toContain(`${name} ${f.label}.png`);
      expect(files).toContain(entry.mask);
    }
    expect(Number.parseInt(readFileSync(at("f/version.txt"), "utf8"), 10)).toBeGreaterThan(0);
  });

  // The steps frameit's editor takes: mask the screenshot, then put it under the frame.
  it.each(Object.entries(FRAMEIT_NAMES))("frames %s as frameit composites it", async (id, name) => {
    await api.exportFrameit(at("f"), { devices: [id] });
    const { offset, width, mask } = JSON.parse(readFileSync(at("f/offsets.json"), "utf8")).portrait[frameitKey(name)];
    const [, x, y] = /^\+(\d+)\+(\d+)$/.exec(offset)!.map(Number) as [number, number, number];
    const frameFile = at(`f/${name} ${api.getDevice(id)!.finishes[0]!.label}.png`);
    const meta = await sharp(at(`f/${mask}`)).metadata();
    expect(meta.width).toBe(width);
    const red = await sharp(shot(meta.width!, meta.height!, "#ff0000")).ensureAlpha().composite([{ input: at(`f/${mask}`), blend: "dest-in" }]).png().toBuffer();
    const frame = await sharp(frameFile).metadata();
    const base = await sharp({ create: { width: frame.width!, height: frame.height!, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: red, left: x, top: y }]).png().toBuffer();
    const { data, info } = await sharp(base).composite([{ input: frameFile }]).raw().toBuffer({ resolveWithObject: true });
    const px = (cx: number, cy: number) => [...data.subarray((cy * info.width + cx) * 4, (cy * info.width + cx) * 4 + 4)];
    // Screen filled edge to edge, corners clear, nothing red outside the body.
    expect(px(x + Math.round(width / 2), y + Math.round(meta.height! / 2))).toEqual([255, 0, 0, 255]);
    expect(px(x + 2, y + Math.round(meta.height! / 2))).toEqual([255, 0, 0, 255]);
    for (const [cx, cy] of [[0, 0], [info.width - 1, 0], [0, info.height - 1], [info.width - 1, info.height - 1]] as const) expect(px(cx, cy)[3]).toBe(0);
    // The screenshot and border share an edge with no canvas showing through it by more than antialiasing.
    for (let cx = x; cx < x + 200; cx++) expect(px(cx, y + Math.round(meta.height! / 2))[3]).toBe(255);
  });

  it("keeps other devices' offsets and refuses to replace frames", async () => {
    mkdirSync(at("f"));
    writeFileSync(at("f/offsets.json"), JSON.stringify({ portrait: { "iPhone X": { offset: "+85+77", width: 1125 } } }));
    writeFileSync(at("f/version.txt"), "1794655124");
    await api.exportFrameit(at("f"));
    expect(JSON.parse(readFileSync(at("f/offsets.json"), "utf8")).portrait["iPhone X"].width).toBe(1125);
    expect(readFileSync(at("f/version.txt"), "utf8")).toBe("1794655124");
    await expect(api.exportFrameit(at("f"))).rejects.toThrow(/--force/);
    await api.exportFrameit(at("f"), { force: true });
  });
  it("says when frameit can't use a device", async () => {
    await expect(api.exportFrameit(at("f"), { devices: ["pixel-10-pro"] })).rejects.toThrow(/doesn't know Pixel 10 Pro/);
  });
});

describe("config", () => {
  const write = (c: object) => writeFileSync(at("openbezels.config.json"), JSON.stringify(c));
  const run = async () => api.runConfig(await api.loadConfig(at("openbezels.config.json")), dir);

  it("frames a folder, preferring the devices and finishes it names", async () => {
    put("screenshots/a.png", 1206, 2622);
    put("screenshots/b.png", 1280, 2856);
    write({ devices: ["iphone-17-pro"], finish: { "iphone-17-pro": "deep-blue" } });
    const { frames } = await run();
    expect(frames.map((f) => f.detection?.device.id)).toEqual(["iphone-17-pro", api.detectDevice(1280, 2856).device.id]);
    expect(readdirSync(at("framed")).sort()).toEqual(["a.png", "b.png"]);
  });

  it("runs store targets per locale, each with its own headlines", async () => {
    put("screenshots/en-US/home.png", 1206, 2622);
    put("screenshots/en-US/list.png", 1206, 2622);
    put("other/home.png", 1206, 2622);
    write({ store: ["appstore-iphone-6.3"], title: "Hi", locales: { "en-US": { titles: { home: "Welcome home" } }, "de-DE": { input: "other", title: "Hallo" } } });
    const { store } = await run();
    expect(store!.errors).toEqual([]);
    expect(store!.files.map((f) => path.relative(dir, f.output)).sort()).toEqual([
      "store/appstore/iphone-6.3/de-DE/home.png",
      "store/appstore/iphone-6.3/en-US/home.png",
      "store/appstore/iphone-6.3/en-US/list.png",
    ]);
    const bytes = store!.files.map((f) => readFileSync(f.output).toString("base64"));
    expect(new Set(bytes).size).toBe(3);
  });

  it.each<[string, string, RegExp]>([
    ["bad JSON", "{ nope", /isn't valid JSON/],
    ["an unknown key", '{"colour":"red"}', /colour/],
    ["a wrong type", '{"padding":"lots"}', /padding/],
    ["an unknown device", '{"devices":["nokia"]}', /unknown device nokia/],
  ])("explains %s", async (_, text, message) => {
    writeFileSync(at("openbezels.config.json"), text);
    await expect(run()).rejects.toThrow(message);
  });
  it("explains a missing file", async () => expect(api.loadConfig(at("nope.json"))).rejects.toThrow(/No config file/));
});

it("generated files are up to date", () => {
  execFileSync("pnpm", ["-s", "check:gen"], { stdio: "pipe" });
});
