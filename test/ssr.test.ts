import { expect, it } from "vitest";

it("the element can be imported where there is no DOM", async () => {
  expect(globalThis.HTMLElement).toBeUndefined();
  await expect(import("../src/element.js")).resolves.toHaveProperty("DeviceFrameElement");
});
