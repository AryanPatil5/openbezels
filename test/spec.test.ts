import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseDevice } from "../src/schema.js";
import { layout, renderSvg } from "../src/render/svg.js";

const load = (f: string) => JSON.parse(readFileSync(`specs/devices/${f}`, "utf8"));
const files = readdirSync("specs/devices").filter((f) => f.endsWith(".json"));

describe.each(files)("%s", (file) => {
  const device = parseDevice(load(file), file);

  it("is named after its id", () => expect(`${device.id}.json`).toBe(file));

  it.each(device.finishes.map((f) => f.id))("renders %s", (finish) => {
    const svg = renderSvg(device, { finish, src: "shot.png" });
    expect(svg).not.toMatch(/NaN|undefined|Infinity/);
    expect(svg).not.toContain("<text");
  });

  it("puts the screen at native size in both orientations", () => {
    expect(layout(device).screen).toMatchObject(device.screen);
    const l = layout(device, { landscape: true }).screen;
    expect([l.width, l.height]).toEqual([device.screen.height, device.screen.width]);
  });
});

describe("parseDevice", () => {
  const good = () => load("iphone-17-pro.json");
  it.each([
    ["missing sources", (d: any) => { d.sources = []; }, /sources/],
    ["insets that do not add up", (d: any) => { d.screenInset.left = 90; }, /body\.width/],
    ["verified with open questions", (d: any) => { d.verified = true; }, /verified/],
    ["a button off the body", (d: any) => { d.buttons[0].offset = 9999; }, /button runs into/],
    ["a button on a corner", (d: any) => { d.buttons[0].offset = 100; }, /button runs into/],
    ["a cutout wider than the screen", (d: any) => { d.cutout.width = 5000; }, /does not fit/],
    ["duplicate finishes", (d: any) => { d.finishes.push(d.finishes[0]); }, /unique/],
    ["unknown fields", (d: any) => { d.logo = "x"; }, /logo/i],
  ])("rejects %s", (_, mutate, message) => {
    const d = good();
    mutate(d);
    expect(() => parseDevice(d, "x")).toThrow(message);
  });

  it("names the available finishes when one is unknown", () => {
    expect(() => renderSvg(parseDevice(good()), { finish: "black" })).toThrow(/silver, cosmic-orange, deep-blue/);
  });

  it("escapes the screenshot URL", () => {
    expect(renderSvg(parseDevice(good()), { src: 'a"><script>' })).not.toContain("<script>");
  });
});
