import { expect, it } from "vitest";
import { edgeFrom, scaffold } from "../scripts/new-device.js";
import { renderSvg } from "../src/render/svg.js";

const args = (over: Record<string, string> = {}) =>
  Object.entries({ name: "Example Phone 2", platform: "android", year: "2026", screen: "1080x2400", ppi: "420", body: "71.5x155", finish: "Black:#222326", source: "https://example.com/specs", ...over }).flatMap(([k, v]) => [`--${k}`, v]);

it("derives a valid, flagged, drawable spec", () => {
  const d = scaffold(args({ cutout: "punch-hole" }));
  expect(d.id).toBe("example-phone-2");
  expect(d.screenInset.left).toBe(51);
  expect(d.verified).toBe(false);
  expect(d.unverified.map((u) => u.field)).toEqual(expect.arrayContaining(["screenCornerRadius", "cutout", "finishes.colors"]));
  expect(renderSvg(d)).not.toMatch(/NaN/);
});
it.each([
  ["a swapped body", { body: "155x71.5" }, /Check --body/],
  ["inches", { body: "2.8x6.1" }, /Check --body/],
  ["a bad finish", { finish: "Black" }, /--finish should look/],
  ["a bad link", { source: "example" }, /sources/],
  ["a bad cutout", { cutout: "hole" }, /--cutout/],
])("catches %s", (_, over, message) => expect(() => scaffold(args(over as Record<string, string>))).toThrow(message));
it("shades from one color", () => expect(edgeFrom("#808080").map((s) => s.color)[2]).toBe("#a9a9a9"));
