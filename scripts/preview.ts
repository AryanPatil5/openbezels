/** Render every device and finish to previews/ with an original sample screen. */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import { parseDevice } from "../src/schema.js";
import { renderSvg } from "../src/render/svg.js";
import { sampleScreen } from "./sample-screen.js";

const only = process.argv[2];
mkdirSync("previews", { recursive: true });

for (const file of readdirSync("specs/devices").filter((f) => f.endsWith(".json"))) {
  const device = parseDevice(JSON.parse(readFileSync(`specs/devices/${file}`, "utf8")), file);
  if (only && device.id !== only) continue;
  const shot = (w: number, h: number) =>
    `data:image/png;base64,${new Resvg(sampleScreen(w, h), { font: { loadSystemFonts: false } }).render().asPng().toString("base64")}`;
  const { width, height } = device.screen;
  const write = (name: string, svg: string) => {
    writeFileSync(`previews/${name}.png`, new Resvg(svg, { font: { loadSystemFonts: false } }).render().asPng());
    console.log(`previews/${name}.png`);
  };
  for (const finish of device.finishes)
    write(`${device.id}-${finish.id}`, renderSvg(device, { finish: finish.id, src: shot(width, height), padding: 80 }));
  write(`${device.id}-shadow`, renderSvg(device, { src: shot(width, height), shadow: true }));
  write(`${device.id}-landscape`, renderSvg(device, { src: shot(height, width), padding: 80, landscape: true }));
  write(`${device.id}-empty`, renderSvg(device));
}
