/** Render every device and finish to previews/, plus a contact sheet. */
import { mkdirSync, writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { canTurn, listDevices } from "../src/detect.js";
import { frame } from "../src/node/frame.js";
import { sampleScreen } from "./sample-screen.js";

const only = process.argv[2];
mkdirSync("previews", { recursive: true });
const png = (svg: string) => new Resvg(svg, { font: { loadSystemFonts: false } }).render().asPng();

const CELL = { width: 720, height: 1000 };
const rows: Buffer[][] = [];

for (const device of listDevices()) {
  if (only && device.id !== only) continue;
  const { width, height } = device.screen;
  const shot = png(sampleScreen(width, height));
  const turned = png(sampleScreen(height, width));
  const variants: [string, Promise<Buffer>][] = [
    ...device.finishes.map((f): [string, Promise<Buffer>] => [
      f.id,
      frame({ input: shot, device: device.id, finish: f.id, padding: 80 }),
    ]),
    ["frameless", frame({ input: shot, device: device.id, style: "frameless", background: "#e4e8f2" })],
    ["shadow", frame({ input: shot, device: device.id, shadow: true, background: "gradient" })],
    ...(canTurn(device) ? [["turned", frame({ input: turned, device: device.id, padding: 80 })] as [string, Promise<Buffer>]] : []),
  ];
  const cells: Buffer[] = [];
  rows.push(cells);
  for (const [name, pending] of variants) {
    const image = await pending;
    writeFileSync(`previews/${device.id}-${name}.png`, image);
    console.log(`previews/${device.id}-${name}.png`);
    cells.push(
      await sharp(image)
        .resize({ ...CELL, fit: "contain", background: "#f5f5f7" })
        .flatten({ background: "#f5f5f7" })
        .png()
        .toBuffer(),
    );
  }
}

if (!only) {
  const cells: Buffer[] = [];
  rows.push(cells);
  for (const [id, w, h] of [["generic-phone", 1080, 2400], ["generic-tablet", 1600, 2560], ["generic-laptop", 2880, 1800], ["generic-desktop", 3840, 2160], ["generic-browser", 2880, 1600], ["generic-window", 2880, 1600]] as const) {
    if (id === "generic-browser") rows.push(cells.splice(0));
    for (const finish of id === "generic-browser" || id === "generic-window" ? ["light", "dark"] : ["black", "silver"]) {
      const image = await frame({ input: png(sampleScreen(w, h)), device: id, finish, url: "openbezels.dev", padding: 80 });
      writeFileSync(`previews/${id}-${finish}.png`, image);
      cells.push(await sharp(image).resize({ ...CELL, fit: "contain", background: "#f5f5f7" }).flatten({ background: "#f5f5f7" }).png().toBuffer());
    }
  }
  const columns = Math.max(...rows.map((r) => r.length));
  await sharp({
    create: { width: columns * CELL.width, height: rows.length * CELL.height, channels: 3, background: "#f5f5f7" },
  })
    .composite(
      rows.flatMap((cells, y) => cells.map((input, x) => ({ input, left: x * CELL.width, top: y * CELL.height }))),
    )
    .png()
    .toFile("previews/contact-sheet.png");
  console.log("previews/contact-sheet.png");
}
