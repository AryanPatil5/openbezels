import type { Device } from "../schema.js";
import { detectDevice, fitDevice, type Detection } from "../detect.js";
import type { GenericOptions } from "../generic.js";
import { finishFor, getFinish } from "../render/svg.js";
import { BezelFolder, compositeBezel, type BezelMatch } from "./bezels.js";
import { Compositor, imageSize, type CompositeOptions } from "./raster.js";

export interface FrameOptions extends GenericOptions {
  /** File path or image bytes. */
  input: string | Buffer;
  /** Device id, alias or name. Detected from the screenshot's size when left out. */
  device?: string;
  /** Devices to choose first when several share a resolution. */
  devices?: readonly string[];
  /** One finish, or a finish per device id. */
  finish?: string | Readonly<Record<string, string>>;
  background?: string;
  padding?: number;
  shadow?: boolean;
  style?: "device" | "frameless";
  /** Force the device on its side, or upright. Follows the screenshot when left out. */
  landscape?: boolean;
  /** Folder of bezel PNGs of your own to use instead of drawn frames. */
  bezels?: string | BezelFolder;
}

export interface Framed {
  png: Buffer;
  detection: Detection;
  /** Size of the screenshot as displayed. */
  shot: { width: number; height: number };
  /** The bezel file used, when there was one. */
  bezel?: BezelMatch;
}

const defaultCompositor = new Compositor();

export async function frameDetailed(options: FrameOptions, compositor = defaultCompositor): Promise<Framed> {
  const { input, device: name, devices, finish: choice, background, padding, shadow, landscape, style, radius, cutout, url } = options;
  const { width, height } = await imageSize(input);
  if (options.bezels) {
    if (style === "frameless") throw new Error("Frameless images have no bezel. Drop the style or the bezel folder.");
    const folder = typeof options.bezels === "string" ? new BezelFolder(options.bezels) : options.bezels;
    if (choice !== undefined && typeof choice !== "string") throw new Error("With your own bezels, name one finish.");
    const bezel = await folder.match({ width, height }, name, choice);
    const png = await compositeBezel(input, bezel, { background, padding, shadow });
    return { png, detection: detectDevice(width, height), shot: { width, height }, bezel };
  }
  const generic = {
    ...(radius !== undefined && { radius }),
    ...(cutout !== undefined && { cutout }),
    ...(url !== undefined && { url }),
  };
  const detection = name ? fitDevice(name, width, height, generic) : detectDevice(width, height, { ...generic, ...(devices && { prefer: devices }) });
  if (landscape !== undefined && width !== height && landscape !== width > height)
    throw new Error(
      `The screenshot is ${width > height ? "landscape" : "portrait"} (${width} x ${height}), but ` +
        `${landscape ? "landscape" : "portrait"} was asked for. Frames never turn the screenshot itself.`,
    );
  const finish = finishFor(detection.device, choice);
  getFinish(detection.device, finish);
  const render: CompositeOptions = {
    landscape: detection.landscape,
    ...(finish !== undefined && { finish }),
    ...(background !== undefined && { background }),
    ...(padding !== undefined && { padding }),
    ...(shadow !== undefined && { shadow }),
    ...(style !== undefined && { style }),
    ...(style === "frameless" && radius !== undefined && { radius }),
  };
  return { png: await compositor.composite(input, detection.device, render), detection, shot: { width, height } };
}

/** Screenshot in, framed PNG out. */
export async function frame(options: FrameOptions): Promise<Buffer> {
  return (await frameDetailed(options)).png;
}

export type { Device };
