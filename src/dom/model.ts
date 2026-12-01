import { canTurn, detectDevice, getDevice } from "../detect.js";
import { GENERIC_IDS, genericDevice, genericTurns, isGenericId, type GenericOptions } from "../generic.js";
import { layout, renderSvg, type RenderOptions } from "../render/svg.js";
import { corners, squirclePath } from "../render/squircle.js";
import type { Device } from "../schema.js";

export interface FrameProps extends GenericOptions {
  /** Device id, alias or name, or `auto` to go by the screenshot's size. */
  device?: string | undefined;
  finish?: string | undefined;
  style?: "device" | "frameless" | undefined;
  shadow?: boolean | undefined;
  /** Follows the screenshot when left out. */
  landscape?: boolean | undefined;
}

export interface FrameModel {
  device: Device;
  landscape: boolean;
  width: number;
  height: number;
  /** Inner SVG behind and in front of the screenshot. */
  under: string;
  over: string;
  /** The screenshot's box, in percent of the whole. */
  screen: { left: string; top: string; width: string; height: string };
  /** CSS `mask-image` that rounds the screenshot. */
  mask: string;
  /** Something the page's author should know. */
  warning: string | undefined;
}

export interface Size {
  width: number;
  height: number;
}

/** Stand-ins until a screenshot has loaded and its size is known. */
const GUESS: Record<string, Size> = {
  "generic-phone": { width: 1080, height: 2400 },
  "generic-tablet": { width: 1600, height: 2560 },
};
const WIDE: Size = { width: 2880, height: 1800 };

const pct = (v: number, of: number) => `${Math.round((v / of) * 1e6) / 1e4}%`;

function choose(props: FrameProps, size: Size | undefined): { device: Device; landscape: boolean } {
  const { device: name = "auto", landscape: wanted } = props;
  const generic = {
    ...(props.radius !== undefined && { radius: props.radius }),
    ...(props.cutout !== undefined && { cutout: props.cutout }),
    ...(props.url !== undefined && { url: props.url }),
  };
  if (name === "auto") {
    if (size) {
      const { device, landscape } = detectDevice(size.width, size.height, generic);
      return { device, landscape: wanted !== undefined && canTurn(device) ? wanted : landscape };
    }
    return { device: genericDevice("generic-phone", 1080, 2400, generic), landscape: false };
  }
  if (isGenericId(name)) {
    const { width, height } = size ?? GUESS[name] ?? WIDE;
    return { device: genericDevice(name, width, height, generic), landscape: genericTurns(name) && width > height };
  }
  const device = getDevice(name);
  if (!device)
    throw new Error(
      `openbezels: unknown device "${name}". Use "auto", ${GENERIC_IDS.join(", ")}, or a device id such as "iphone-17-pro".`,
    );
  const upright = device.screen.height >= device.screen.width;
  const turned = wanted ?? (size !== undefined && size.width !== size.height && size.width > size.height === upright);
  return { device, landscape: canTurn(device) && turned };
}

const inner = (svg: string) => svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");

/** Everything a component needs to draw a frame around an `<img>`. */
export function frameModel(props: FrameProps, size: Size | undefined, idPrefix: string): FrameModel {
  const { device, landscape } = choose(props, size);
  // A finish the device doesn't have is easy to reach by switching devices, so
  // it costs a warning, not the page.
  const known = props.finish === undefined || device.finishes.some((f) => f.id === props.finish);
  const options: RenderOptions = {
    landscape,
    idPrefix,
    ...(known && props.finish !== undefined && { finish: props.finish }),
    ...(props.style !== undefined && { style: props.style }),
    ...(props.shadow !== undefined && { shadow: props.shadow }),
    ...(props.style === "frameless" && props.radius !== undefined && { radius: props.radius }),
  };
  const box = layout(device, options);
  const { x, y, width, height, cornerRadius } = box.screen;
  const outline = squirclePath(0, 0, width, height, corners(cornerRadius), device.cornerSmoothing);
  const mask = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none"><path d="${outline}"/></svg>`;
  return {
    device,
    landscape,
    width: box.width,
    height: box.height,
    under: inner(renderSvg(device, { ...options, idPrefix: `${idPrefix}-u`, part: "under" })),
    over: inner(renderSvg(device, { ...options, idPrefix: `${idPrefix}-o`, part: "over" })),
    screen: { left: pct(x, box.width), top: pct(y, box.height), width: pct(width, box.width), height: pct(height, box.height) },
    warning: known
      ? undefined
      : `openbezels: ${device.displayName} has no finish "${props.finish}". Available: ${device.finishes.map((f) => f.id).join(", ")}`,
    mask: `url("data:image/svg+xml,${encodeURIComponent(mask)}")`,
  };
}
