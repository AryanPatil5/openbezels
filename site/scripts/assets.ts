/** Gallery pictures and the share image, all from the library's own renderer. */
import { mkdirSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { GENERIC_IDS, genericDevice, listDevices } from "../../src/core";
import { FONTS } from "../../src/node/fonts";
import { frame } from "../../src/node/frame";
import { sampleScreen } from "../src/lib/sample";

const out = new URL("../public/generated/", import.meta.url).pathname;
mkdirSync(out, { recursive: true });

const png = (svg: string) => new Resvg(svg, { font: FONTS }).render().asPng();
const GENERIC: Record<string, [number, number]> = { "generic-phone": [1080, 2400], "generic-tablet": [1600, 2560], "generic-laptop": [2880, 1800], "generic-desktop": [2560, 1440], "generic-browser": [2880, 1800], "generic-window": [2880, 1800] };

/** Finishes that read on both the light and the dark tiles. */
const FINISH: Record<string, string> = {
  "iphone-18-pro": "burgundy", "iphone-18-pro-max": "glacier", "iphone-17": "lavender", "iphone-17-pro": "cosmic-orange", "iphone-17-pro-max": "silver",
  "iphone-air": "light-gold", "iphone-duo-inner": "star-white", "iphone-duo-outer": "night-sky", "galaxy-s26": "cobalt-violet", "pixel-10-pro": "jade", "pixel-11-pro": "canyon",
  "ipad-pro-13": "silver", "ipad-air-13": "blue", "ipad-air-11": "purple", "macbook-air-13": "sky-blue", "macbook-pro-14": "silver", "apple-watch-series-12-46mm": "radiant-gold",
  "generic-phone": "silver", "generic-tablet": "silver", "generic-laptop": "silver", "generic-desktop": "silver",
};

const all = [
  ...listDevices(),
  ...GENERIC_IDS.map((id) => genericDevice(id, ...GENERIC[id]!)),
];
for (const d of all) {
  const { width, height } = d.screen;
  const image = await frame({ input: png(sampleScreen(width, height)), device: d.id, ...(FINISH[d.id] && { finish: FINISH[d.id]! }), ...(d.chrome && { url: "example.com" }) });
  await sharp(image)
    .resize(640, 640, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 86 })
    .toFile(`${out}${d.id}.webp`);
}

const shot = async (id: string, finish: string, w: number, h: number, height: number) =>
  sharp(await frame({ input: png(sampleScreen(w, h)), device: id, finish, shadow: true })).resize({ height }).png().toBuffer();
const text = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#edccbe"/>
<path d="M560 700V250C560 60 600 20 790 20h220c190 0 230 40 230 230v450Z" fill="#351a2b"/>
<g font-family="Inter" font-weight="700" fill="#351a2b"><text x="64" y="250" font-size="84" letter-spacing="-3.6">Frame any</text><text x="64" y="336" font-size="84" letter-spacing="-3.6">screenshot</text></g>
<g font-family="Inter" font-weight="500" font-size="30" fill="#351a2b"><text x="66" y="404">Free device frames,</text><text x="66" y="444">drawn entirely in code</text><text x="66" y="566" font-weight="700" letter-spacing="-0.8">openbezels</text></g></svg>`;
await sharp(png(text))
  .composite([
    { input: await shot("iphone-18-pro", "burgundy", 1206, 2622, 616), left: 600, top: 8 },
    { input: await shot("pixel-11-pro", "fog", 1280, 2856, 520), left: 890, top: 60 },
  ])
  .png()
  .toFile(`${out}og.png`);
console.log(`${all.length} pictures and og.png`);
