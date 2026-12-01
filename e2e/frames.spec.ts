import { expect, test } from "@playwright/test";
import { GENERIC_IDS, genericDevice, layout, listDevices, renderSvg, type RenderOptions } from "../src/core.js";

const SIZE: Record<string, [number, number]> = { "generic-phone": [1080, 2400], "generic-tablet": [1600, 2560], "generic-laptop": [2880, 1800], "generic-desktop": [2560, 1440], "generic-browser": [1440, 900], "generic-window": [1440, 900] };
const all = [...listDevices(), ...GENERIC_IDS.map((id) => genericDevice(id, ...SIZE[id]!))];
const shot = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><rect width="100" height="100" fill="#e9eef2"/><rect width="100" height="30" fill="#2a9d8f"/><rect width="30" height="100" fill="#e76f51"/></svg>')}`;

for (const device of all) {
  const looks: [string, RenderOptions][] = [
    ...device.finishes.map((f): [string, RenderOptions] => [f.id, { finish: f.id }]),
    ["frameless", { style: "frameless" }],
    ...(device.platform === "ios" || device.platform === "android" ? [["turned", { landscape: true }] as [string, RenderOptions]] : []),
  ];
  for (const [name, options] of looks)
    test(`${device.id} ${name}`, async ({ page }) => {
      const svg = renderSvg(device, { ...options, src: shot, background: "#f4f4f6", padding: 60 });
      const box = layout(device, { ...options, background: "#f4f4f6", padding: 60 });
      const scale = 640 / Math.max(box.width, box.height);
      const size = { width: Math.round(box.width * scale), height: Math.round(box.height * scale) };
      await page.setViewportSize(size);
      await page.setContent(`<style>body{margin:0}svg{display:block;width:${size.width}px;height:${size.height}px}</style>${svg}`);
      await expect(page).toHaveScreenshot(`${device.id}-${name}.png`);
    });
}
