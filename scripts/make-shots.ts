/** Write sample screenshots: make-shots.ts <dir> <width>x<height> [count] */
import { mkdirSync, writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import { sampleScreen } from "./sample-screen.js";

const [dir, size, count = "1"] = process.argv.slice(2);
const [w, h] = (size ?? "").split("x").map(Number);
if (!dir || !w || !h) throw new Error("Usage: make-shots.ts <dir> <width>x<height> [count]");
mkdirSync(dir, { recursive: true });
const png = new Resvg(sampleScreen(w, h), { font: { loadSystemFonts: false } }).render().asPng();
for (let i = 1; i <= Number(count); i++) writeFileSync(`${dir}/${size}-${i}.png`, png);
