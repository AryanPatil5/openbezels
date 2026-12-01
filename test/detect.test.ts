import { describe, expect, it } from "vitest";
import { canTurn, detectDevice, fitDevice, getDevice, listDevices } from "../src/detect.js";
import { layout } from "../src/render/svg.js";

const base = getDevice("iphone-17-pro")!;

describe("detectDevice", () => {
  it.each(listDevices().map((d) => [d.id, d] as const))("finds %s's resolution both ways up", (_, d) => {
    const { width, height } = d.screen;
    for (const [w, h] of canTurn(d) ? ([[width, height], [height, width]] as const) : ([[width, height]] as const)) {
      const found = detectDevice(w, h);
      expect(found.match).toBe("exact");
      expect(found.candidates).toContain(d);
      expect(found.landscape).toBe(w > h !== found.device.screen.width > found.device.screen.height);
    }
  });

  it("never turns a Mac or a watch", () => {
    expect(detectDevice(1664, 2560).device.id).toBe("generic-tablet");
    expect(detectDevice(496, 416).match).toBe("generic");
    expect(() => fitDevice("macbook-air-13", 1664, 2560)).toThrow(/doesn't fit/);
  });

  it("knows a Mac's scaled screenshots and the Duo's panel size", () => {
    expect(detectDevice(2940, 1912).device.id).toBe("macbook-air-13");
    expect(detectDevice(1878, 2670)).toMatchObject({ device: { id: "iphone-duo-inner" }, landscape: true });
  });

  it("prefers the newest real device on shared resolutions", () => {
    const { device, candidates } = detectDevice(1206, 2622);
    expect(device.year).toBe(Math.max(...candidates.map((d) => d.year)));
    expect(candidates.map((d) => d.id)).toEqual(expect.arrayContaining(["iphone-17", "iphone-17-pro"]));
  });

  it("picks the newest when a resolution is shared, and lists them all", () => {
    const older = { ...base, id: "older", year: 2024 };
    const newer = { ...base, id: "newer", year: 2026 };
    const found = detectDevice(1206, 2622, { devices: [older, base, newer] });
    expect(found.device.id).toBe("newer");
    expect(found.candidates.map((d) => d.id)).toEqual(["newer", "iphone-17-pro", "older"]);
  });

  it.each([
    [1080, 2400, "generic-phone", false],
    [2400, 1080, "generic-phone", true],
    [1600, 2560, "generic-tablet", false],
    [1640, 2360, "generic-tablet", false],
    [2048, 1536, "generic-tablet", true],
    [2000, 2000, "generic-tablet", false],
    [2880, 1800, "generic-laptop", false],
    [3840, 2160, "generic-desktop", false],
  ])("falls back for %i x %i to %s", (w, h, id, landscape) => {
    const found = detectDevice(w, h, { devices: [] });
    expect(found).toMatchObject({ match: "generic", landscape, device: { id } });
    expect(layout(found.device, { landscape }).screen).toMatchObject({ width: w, height: h });
  });

  it("applies generic radius and cutout", () => {
    const { device } = detectDevice(1080, 2400, { devices: [], radius: 12, cutout: "punch-hole" });
    expect(device.screenCornerRadius).toBe(12);
    expect(device.cutout.type).toBe("punch-hole");
  });

  it("rejects nonsense sizes", () => expect(() => detectDevice(0, 100)).toThrow(/size/));
});

describe("fitDevice", () => {
  it.each(["iphone-17-pro", "iPhone 17 Pro", "17-pro", "IPHONE17PRO"])("accepts %s", (name) => {
    expect(fitDevice(name, 1206, 2622).device.id).toBe("iphone-17-pro");
  });
  it("accepts a scaled screenshot", () => expect(fitDevice("iphone-17-pro", 603, 1311).landscape).toBe(false));
  it("refuses to stretch", () => expect(() => fitDevice("iphone-17-pro", 1000, 1000)).toThrow(/doesn't fit iPhone 17 Pro/));
  it("lists devices when the name is unknown", () => expect(() => fitDevice("nokia", 1, 1)).toThrow(/iphone-17-pro, .*generic-phone/));
});
