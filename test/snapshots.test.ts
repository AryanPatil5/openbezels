import { expect, it } from "vitest";
import { listDevices } from "../src/detect.js";
import { renderSvg } from "../src/render/svg.js";

it.each(listDevices().map((d) => [d.id, d] as const))("%s draws as before", async (id, device) => {
  // A tag per line, so a change shows up as a readable diff.
  await expect(renderSvg(device).replaceAll("><", ">\n<")).toMatchFileSnapshot(`snapshots/${id}.svg`);
});
