import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { FONTS } from "./fonts.js";
import type { Device } from "../schema.js";
import { layout, renderSvg, type RenderOptions } from "../render/svg.js";
import { squirclePath } from "../render/squircle.js";

type Raw = { data: Buffer; width: number; height: number };

const rasterize = (svg: string): Raw => {
  const image = new Resvg(svg, { font: FONTS }).render();
  return { data: image.pixels, width: image.width, height: image.height };
};

const asInput = (raw: Raw) =>
  ({ raw: { width: raw.width, height: raw.height, channels: 4 as const }, premultiplied: true });

interface Template {
  width: number;
  height: number;
  screen: ReturnType<typeof layout>["screen"];
  under: Raw;
  over: Raw;
  mask: Raw;
}

/** Everything that stays the same from one screenshot to the next. */
function makeTemplate(device: Device, options: RenderOptions): Template {
  const box = layout(device, options);
  const { width, height, cornerRadius } = box.screen;
  const path = squirclePath(0, 0, width, height, cornerRadius, device.cornerSmoothing);
  return {
    width: box.width,
    height: box.height,
    screen: box.screen,
    under: rasterize(renderSvg(device, { ...options, part: "under" })),
    over: rasterize(renderSvg(device, { ...options, part: "over" })),
    mask: rasterize(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><path d="${path}"/></svg>`),
  };
}

export type CompositeOptions = Omit<RenderOptions, "src" | "part" | "idPrefix">;

export interface DeviceLayers {
  width: number;
  height: number;
  screen: ReturnType<typeof layout>["screen"];
  /** Everything behind the screenshot, as a canvas-sized PNG. */
  under: Buffer;
  /** Everything in front of the screenshot (bezel edges, cutout), as a canvas-sized PNG. */
  over: Buffer;
  /** The screen's rounded shape, as a screen-sized PNG (opaque inside, transparent outside). */
  mask: Buffer;
}

const toPng = (raw: Raw) => sharp(raw.data, { raw: { width: raw.width, height: raw.height, channels: 4 } }).png().toBuffer();

/**
 * The static layers a screenshot is composited between, as real PNG files. Used
 * where the screen content isn't a single raster Compositor can paste in memory,
 * such as a video frame processed by ffmpeg.
 */
export async function renderLayers(device: Device, options: CompositeOptions): Promise<DeviceLayers> {
  const template = makeTemplate(device, options);
  const [under, over, mask] = await Promise.all([toPng(template.under), toPng(template.over), toPng(template.mask)]);
  return { width: template.width, height: template.height, screen: template.screen, under, over, mask };
}

/** Frames screenshots, reusing the drawn frame for shots that share one. */
export class Compositor {
  private readonly cache = new Map<string, Template>();

  async composite(input: string | Buffer, device: Device, options: CompositeOptions): Promise<Buffer> {
    const id = JSON.stringify([device, options]);
    let template = this.cache.get(id);
    if (!template) {
      template = makeTemplate(device, options);
      // Generic frames are per size, so a folder of odd sizes could pile up.
      if (this.cache.size >= 8) this.cache.delete(this.cache.keys().next().value!);
      this.cache.set(id, template);
    }
    const { screen, under, over, mask } = template;
    const shot = await sharp(input)
      .rotate()
      .resize(screen.width, screen.height, { fit: "fill" })
      .toColourspace("srgb")
      .ensureAlpha()
      .composite([{ input: mask.data, blend: "dest-in", ...asInput(mask) }])
      .raw({ depth: "uchar" })
      .toBuffer();
    return sharp(under.data, { raw: { ...asInput(under).raw, premultiplied: true } })
      .composite([
        { input: shot, left: screen.x, top: screen.y, raw: { width: screen.width, height: screen.height, channels: 4 } },
        { input: over.data, ...asInput(over) },
      ])
      .png({ compressionLevel: 6 })
      .toBuffer();
  }
}

/** Size as displayed, after any EXIF rotation. */
export async function imageSize(input: string | Buffer): Promise<{ width: number; height: number }> {
  const { width, height, orientation = 1 } = await sharp(input).metadata();
  return orientation >= 5 ? { width: height, height: width } : { width, height };
}
