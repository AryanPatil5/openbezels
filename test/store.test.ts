import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { sampleScreen } from "../scripts/sample-screen.js";
import { exportStore, validateStoreImage } from "../src/node/store.js";
import { titleFont } from "../src/node/fonts.js";
import { readableOn, storeLayout, wrap, type Measure } from "../src/render/store.js";
import { parseBackground } from "../src/render/background.js";
import { parseTarget } from "../src/store/schema.js";
import { listStoreTargets, selectTargets } from "../src/store/targets.js";

vi.setConfig({ testTimeout: 60_000 });

const shot = (w: number, h: number) => new Resvg(sampleScreen(w, h), { font: { loadSystemFonts: false } }).render().asPng();
const even: Measure = (text, size) => text.length * size * 0.5;

let dir: string;
const put = (name: string, w: number, h: number) => {
  mkdirSync(path.dirname(path.join(dir, "in", name)), { recursive: true });
  writeFileSync(path.join(dir, "in", name), shot(w, h));
};
const run = (store: string, more: object = {}) => exportStore({ input: path.join(dir, "in"), out: path.join(dir, "out"), store, ...more });
const rel = (files: { output: string }[]) => files.map((f) => path.relative(path.join(dir, "out"), f.output));
beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "openbezels-store-"));
});

describe("store targets", () => {
  it.each(readdirSync("specs/stores"))("%s is valid, sourced and dated", (file) => {
    const t = parseTarget(JSON.parse(readFileSync(`specs/stores/${file}`, "utf8")), file);
    expect(`${t.id}.json`).toBe(file);
    expect(t.sources.length).toBeGreaterThan(0);
    expect(t.alpha).toBe(false);
  });
  it("rejects a size outside the store's range or shape", () => {
    const phone = JSON.parse(readFileSync("specs/stores/play-phone.json", "utf8"));
    expect(() => parseTarget({ ...phone, sizes: [{ width: 1080, height: 2400 }] })).toThrow(/aspect/);
    expect(() => parseTarget({ ...phone, sizes: [{ width: 2700, height: 4800 }] })).toThrow(/320 to 3840/);
    expect(() => parseTarget({ ...phone, sources: [] })).toThrow(/sources/);
  });
  it("selects groups and ids", () => {
    const all = selectTargets("all").targets.map((t) => t.id);
    expect(all).toEqual(expect.arrayContaining(["appstore-iphone-6.3", "appstore-iphone-6.9", "appstore-ipad-13", "play-phone"]));
    expect(all).not.toContain("appstore-iphone-5.5");
    expect(selectTargets("play").targets.every((t) => t.store === "play")).toBe(true);
    expect(selectTargets("appstore-iphone-5.5, play-phone").targets).toHaveLength(2);
    expect(() => selectTargets("nokia")).toThrow(/Unknown store target "nokia"/);
    expect(() => selectTargets("")).toThrow(/at least one/);
  });
});

describe("validateStoreImage", () => {
  const phone = listStoreTargets().find((t) => t.id === "play-phone")!;
  const make = (w: number, h: number, channels: 3 | 4) => sharp({ create: { width: w, height: h, channels, background: "#fff" } });
  it("accepts a good image", async () => validateStoreImage(await make(1080, 1920, 3).png().toBuffer(), phone));
  it.each<[string, () => Promise<Buffer>, RegExp]>([
    ["wrong size", () => make(1080, 1921, 3).png().toBuffer(), /1080 x 1921 isn't accepted/],
    ["alpha", () => make(1080, 1920, 4).png().toBuffer(), /alpha/],
    ["wrong format", () => make(1080, 1920, 3).webp().toBuffer(), /webp isn't accepted/],
    ["not an image", async () => Buffer.from("no"), /readable/],
  ])("rejects %s", async (_, bytes, message) => expect(validateStoreImage(await bytes(), phone)).rejects.toThrow(message));
  it("rejects a file over the limit", async () => {
    await expect(validateStoreImage(await make(1080, 1920, 3).png().toBuffer(), { ...phone, maxBytes: 100 })).rejects.toThrow(/over the limit/);
  });
});

describe("exportStore", () => {
  it("makes every needed size for what it's given, by locale, exact and opaque", async () => {
    for (const l of ["en-US", "de-DE"]) {
      put(`${l}/a.png`, 1206, 2622);
      put(`${l}/b.png`, 2622, 1206);
      put(`${l}/p.png`, 2064, 2752);
      put(`${l}/d.png`, 1280, 2856);
    }
    const { files, errors } = await run("all", { title: "Hello & <goodbye>", background: "gradient" });
    expect(errors).toEqual([]);
    expect(rel(files)).toEqual(
      expect.arrayContaining([
        "appstore/iphone-6.9/en-US/a.png", "appstore/iphone-6.3/de-DE/b.png", "appstore/ipad-13/en-US/p.png",
        "play/phone/en-US/d.png", "play/feature-graphic/de-DE/d.png",
      ]),
    );
    expect(rel(files).some((f) => f.startsWith("play/") && !f.endsWith("d.png"))).toBe(false);
    for (const f of files) {
      const meta = await sharp(f.output).metadata();
      expect(f.target.sizes).toContainEqual({ width: meta.width, height: meta.height });
      expect(meta.hasAlpha).toBe(false);
      expect(meta.channels).toBe(3);
    }
    const wide = await sharp(path.join(dir, "out/appstore/iphone-6.9/en-US/b.png")).metadata();
    expect([wide.width, wide.height]).toEqual([2868, 1320]);
  });

  it("makes one feature graphic per folder", async () => {
    for (const n of ["1", "2", "3"]) put(`en-US/${n}.png`, 1280, 2856);
    expect(rel((await run("play-feature-graphic")).files)).toEqual(["play/feature-graphic/en-US/1.png"]);
  });

  it("gives an Apple screenshot a neutral frame on Play, and says so", async () => {
    put("a.png", 1206, 2622);
    const { files, notes } = await run("play-phone");
    expect(files[0]!.device.id).toBe("generic-phone");
    expect(notes.join()).toMatch(/iPhone 18 Pro screenshots got a generic phone frame/);
    const own = await run("play-phone", { device: "iphone-17-pro" });
    expect(own.files[0]!.device.id).toBe("iphone-17-pro");
  });

  it("skips the other platform's store unless asked, and says so", async () => {
    put("a.png", 1206, 2622);
    const { files, notes } = await run("all");
    expect(rel(files).every((f) => f.startsWith("appstore/"))).toBe(true);
    expect(notes.join()).toMatch(/Skipped play\/phone/);
  });

  it("passes on store advice", async () => {
    put("t.png", 1600, 2560);
    const { notes } = await run("play-tablet-10", { title: "Hi" });
    expect(notes.join()).toMatch(/without text/);
    put("a.png", 1280, 2856);
    expect((await run("play-feature-graphic", { style: "device" })).notes.join()).toMatch(/without device imagery/);
  });

  it("warns past the store's count", async () => {
    for (let i = 0; i < 9; i++) put(`${i}.png`, 1280, 2856);
    expect((await run("play-phone")).notes.join()).toMatch(/has 9 images. Phone takes 8/);
  });

  it("keeps watch screenshots bare and at their own size", async () => {
    put("w.png", 396, 484);
    const { files } = await run("appstore-watch");
    expect(await sharp(files[0]!.output).metadata()).toMatchObject({ width: 396, height: 484, hasAlpha: false });
  });

  it("falls back to JPEG when a PNG is too big", async () => {
    const noise = Buffer.alloc(1080 * 1920 * 3).map(() => Math.random() * 255);
    mkdirSync(path.join(dir, "in"));
    writeFileSync(path.join(dir, "in/n.png"), await sharp(noise, { raw: { width: 1080, height: 1920, channels: 3 } }).png().toBuffer());
    const target = listStoreTargets().find((t) => t.id === "play-phone")!;
    const { files, errors } = await run("play-phone", { style: "frameless", padding: 0, shadow: false, radius: 0 });
    expect(errors).toEqual([]);
    expect(readFileSync(files[0]!.output).length).toBeLessThanOrEqual(target.maxBytes!);
  });

  it("reports a named target nothing suits, and carries on past a bad file", async () => {
    put("a.png", 1206, 2622);
    writeFileSync(path.join(dir, "in/bad.png"), "nope");
    const { files, errors } = await run("appstore-iphone-6.3,appstore-ipad-13");
    expect(files).toHaveLength(1);
    expect(errors.map((e) => e.error.message).join()).toMatch(/No screenshot suits iPad 13/);
    expect(errors).toHaveLength(2);
  });

  it("refuses a transparent background", async () => {
    put("a.png", 1206, 2622);
    expect((await run("appstore-iphone-6.3", { background: "transparent" })).errors[0]!.error.message).toMatch(/can't be transparent/);
    expect(existsSync(path.join(dir, "out/appstore/iphone-6.3/a.png"))).toBe(false);
  });
});

describe("storeLayout", () => {
  const canvas = { width: 1320, height: 2868 };
  it("leaves the whole canvas without a title", () => expect(storeLayout(canvas, {}, even).lines).toEqual([]));
  it("keeps the headline above the device", () => {
    const { area, svg } = storeLayout(canvas, { title: { text: "Plan your week in one tap" } }, even);
    const bottoms = [...svg.matchAll(/<text x="[^"]+" y="([\d.]+)"/g)].map((m) => Number(m[1]));
    expect(Math.max(...bottoms)).toBeLessThan(area.y);
  });
  it("shrinks long titles and refuses impossible ones", () => {
    const size = (text: string) => Number(/font-size="([\d.]+)"/.exec(storeLayout(canvas, { title: { text } }, even).svg)![1]);
    expect(size("Short")).toBeGreaterThan(size("A fairly long headline that will certainly need to wrap over several lines here"));
    expect(() => storeLayout(canvas, { title: { text: "x".repeat(400) } }, even)).toThrow(/too long/);
  });
  it("escapes the title and checks the color", () => {
    expect(storeLayout(canvas, { title: { text: "<b>&" } }, even).svg).toContain("&lt;b&gt;&amp;");
    expect(() => storeLayout(canvas, { title: { text: "a", color: "red" } }, even)).toThrow(/title color/);
  });
  it("puts the headline beside an upright device on a banner only", () => {
    const banner = { width: 1024, height: 500 };
    expect(storeLayout(banner, { title: { text: "Hi" } }, even).area.x).toBeGreaterThan(500);
    expect(storeLayout(banner, { title: { text: "Hi" }, wideShot: true }, even).area.x).toBeLessThan(100);
  });
  it("picks readable text", () => {
    expect(readableOn(parseBackground("#101226")!)).toBe("#ffffff");
    expect(readableOn(parseBackground("#eef1f6")!)).toBe("#111318");
  });
  it("refuses padding that leaves no room", () => expect(() => storeLayout(canvas, { padding: 900 }, even)).toThrow(/no room/));
});

describe("wrap", () => {
  const within = (n: number) => (l: string) => l.length <= n;
  it("breaks at spaces and keeps forced lines", () => expect(wrap("one two three\nfour", within(8))).toEqual(["one two", "three", "four"]));
  it("breaks scripts without spaces, and never before closing punctuation", () => {
    const lines = wrap("一週間の予定を、ワンタップで", within(8));
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.every((l) => !/^[、。]/.test(l))).toBe(true);
  });
  it("prefers a comma in Japanese", () => {
    const cjk: Measure = (t, s) => [...t].length * s;
    expect(storeLayout({ width: 1320, height: 2868 }, { title: { text: "一週間の予定を、ワンタップで立てましょう" } }, cjk).lines[0]).toBe("一週間の予定を、");
  });
});

describe("titleFont", () => {
  it("measures Inter exactly and in proportion", () => {
    const { measure } = titleFont({ text: "Hello" });
    const w = measure("Hello", 100, "Inter", 700);
    expect(w).toBeGreaterThan(200);
    expect(measure("Hello", 50, "Inter", 700)).toBeCloseTo(w / 2);
  });
  it("draws from a font file", () => {
    const f = titleFont({ text: "Hello", font: "fonts/Inter-Medium.ttf" });
    f.check();
    expect(f.measure("Hello", 100, "", 500)).toBeGreaterThan(200);
  });
  it("explains a missing font file and missing letters", () => {
    expect(() => titleFont({ text: "a", font: "nope.ttf" })).toThrow(/No such font file/);
    expect(() => titleFont({ text: "日本", font: "fonts/Inter-Medium.ttf" }).check()).toThrow(/no letters/);
  });
});
