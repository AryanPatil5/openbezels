import { layout } from "./render/svg.js";
import { squirclePath } from "./render/squircle.js";
import type { Cutout, Device } from "./schema.js";

export interface Mask {
  device: string;
  /** Size of the frame image this mask belongs to, buttons included. */
  frame: { width: number; height: number };
  /** Where the screenshot goes in it. */
  screen: { x: number; y: number; width: number; height: number };
  /** Top-left, top-right, bottom-right, bottom-left. */
  cornerRadius: [number, number, number, number];
  cornerSmoothing: number;
  /** SVG path of the rounded screen, relative to the screen's top left. */
  path: string;
  /** Drawn over the screenshot, relative to the screen's top left, with the device upright. */
  cutout: Cutout;
}

/** Everything another tool needs to put a screenshot into a frame itself. */
export function getMask(device: Device, options: { landscape?: boolean } = {}): Mask {
  const box = layout(device, options);
  const { cornerRadius, ...screen } = box.screen;
  return {
    device: device.id,
    frame: { width: box.width, height: box.height },
    screen,
    cornerRadius,
    cornerSmoothing: device.cornerSmoothing,
    path: squirclePath(0, 0, screen.width, screen.height, cornerRadius, device.cornerSmoothing),
    cutout: device.cutout,
  };
}
