import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { getDevice, listDevices } from "../detect.js";
import { getMask } from "../mask.js";
import { layout, renderSvg } from "../render/svg.js";
import type { Device } from "../schema.js";

/** frameit only frames devices on its own list, under these names. */
export const FRAMEIT_NAMES: Readonly<Record<string, string>> = {
  "iphone-17": "Apple iPhone 17",
  "iphone-17-pro": "Apple iPhone 17 Pro",
  "iphone-17-pro-max": "Apple iPhone 17 Pro Max",
  "iphone-duo-outer": "Apple iPhone Duo Outer",
  "iphone-duo-inner": "Apple iPhone Duo Inner",
};

/** As frameit's Offsets.sanitize_device_name. */
export const frameitKey = (name: string): string => name.replaceAll("Apple", "").replaceAll("-", " ").trim();

const png = (svg: string) => new Resvg(svg, { font: { loadSystemFonts: false } }).render().asPng();

const pick = (ids: readonly string[] | undefined, all: Device[]): Device[] =>
  ids?.map((id) => {
    const device = getDevice(id);
    if (!device) throw new Error(`Unknown device "${id}". Run "openbezels list" to see them all.`);
    return device;
  }) ?? all;

export interface FrameitResult {
  files: string[];
  devices: string[];
}

/**
 * Write frames, screen masks, offsets.json and version.txt the way frameit reads
 * them. Other devices' entries in an existing offsets.json are kept.
 */
export async function exportFrameit(dir: string, options: { devices?: string[]; force?: boolean } = {}): Promise<FrameitResult> {
  const devices = pick(options.devices, listDevices().filter((d) => d.id in FRAMEIT_NAMES));
  const unknown = devices.filter((d) => !(d.id in FRAMEIT_NAMES));
  if (unknown.length)
    throw new Error(
      `frameit doesn't know ${unknown.map((d) => d.displayName).join(", ")}, so it would never use the frame. ` +
        `It knows ${Object.keys(FRAMEIT_NAMES).join(", ")}.`,
    );

  const images: [string, Buffer][] = [];
  const offsets: Record<string, { offset: string; width: number; mask: string }> = {};
  for (const device of devices) {
    const name = FRAMEIT_NAMES[device.id]!;
    // frameit keeps portrait frames only and turns them itself.
    const landscape = device.screen.width > device.screen.height;
    const { screen } = layout(device, { landscape });
    const { path: outline } = getMask(device, { landscape });
    const mask = `${name} Screen Mask.png`;
    for (const finish of device.finishes)
      images.push([`${name} ${finish.label}.png`, png(renderSvg(device, { finish: finish.id, landscape }))]);
    // White and solid inside, black and clear outside, so reading either the
    // brightness or the alpha of the mask gives the same shape.
    images.push([
      mask,
      png(`<svg xmlns="http://www.w3.org/2000/svg" width="${screen.width}" height="${screen.height}"><path d="${outline}" fill="#fff"/></svg>`),
    ]);
    offsets[frameitKey(name)] = { offset: `+${screen.x}+${screen.y}`, width: screen.width, mask };
  }

  const taken = images.map(([file]) => file).filter((file) => existsSync(path.join(dir, file)));
  if (taken.length && !options.force)
    throw new Error(`${dir} already has ${taken.length} of these frames, such as "${taken[0]}". Use --force to replace them.`);

  const offsetsPath = path.join(dir, "offsets.json");
  let existing: { portrait?: Record<string, unknown> } = {};
  if (existsSync(offsetsPath)) {
    try {
      existing = JSON.parse(await readFile(offsetsPath, "utf8")) as typeof existing;
    } catch {
      throw new Error(`Can't read ${offsetsPath}. Fix or remove it, then try again.`);
    }
  }
  await mkdir(dir, { recursive: true });
  for (const [file, bytes] of images) await writeFile(path.join(dir, file), bytes);
  await writeFile(offsetsPath, `${JSON.stringify({ ...existing, portrait: { ...existing.portrait, ...offsets } }, null, 2)}\n`);
  // frameit only trusts a folder whose version is a positive number.
  const version = path.join(dir, "version.txt");
  if (!existsSync(version)) await writeFile(version, "1\n");
  return { files: [...images.map(([file]) => file), "offsets.json", "version.txt"], devices: devices.map((d) => d.displayName) };
}

/** One JSON file per device with its screen rectangle, corners and outline. */
export async function exportMasks(dir: string, options: { devices?: string[] } = {}): Promise<string[]> {
  const devices = pick(options.devices, listDevices());
  await mkdir(dir, { recursive: true });
  const files = devices.map((d) => `${d.id}.json`);
  await Promise.all(devices.map((d, i) => writeFile(path.join(dir, files[i]!), `${JSON.stringify(getMask(d), null, 2)}\n`)));
  return files;
}
