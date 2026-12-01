import type { Button, Cutout, Device, Finish } from "../schema.js";
import { fmt, insetRadius, squirclePath } from "./squircle.js";

export interface RenderOptions {
  /** Finish id. Defaults to the first finish in the spec. */
  finish?: string;
  /** Screenshot URL or data URI. Leave out to get an empty, see-through screen. */
  src?: string;
  /** Transparent space around the device, in screen px. */
  padding?: number;
  shadow?: boolean;
  /** Turn the device a quarter turn counter-clockwise. `src` stays upright. */
  landscape?: boolean;
  /** Prefix for element ids, so several frames can share one document. */
  idPrefix?: string;
}

export interface FrameLayout {
  width: number;
  height: number;
  /** Device body on the canvas. */
  body: { x: number; y: number; width: number; height: number };
  /** Screen on the canvas. */
  screen: { x: number; y: number; width: number; height: number; cornerRadius: number };
}

const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function getFinish(device: Device, finishId?: string): Finish {
  if (finishId === undefined) return device.finishes[0]!;
  const found = device.finishes.find((f) => f.id === finishId);
  if (found) return found;
  throw new Error(
    `${device.displayName} has no finish "${finishId}". Available: ${device.finishes.map((f) => f.id).join(", ")}`,
  );
}

/** Color at `t` along ascending gradient stops. */
function mixStops(stops: Finish["edgeGradient"], t: number): string {
  const after = stops.findIndex((s) => s.at >= t);
  if (after === 0) return stops[0]!.color;
  if (after === -1) return stops[stops.length - 1]!.color;
  const lo = stops[after - 1]!;
  const hi = stops[after]!;
  const k = hi.at === lo.at ? 1 : (t - lo.at) / (hi.at - lo.at);
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const mixed = [0, 1, 2].map((i) => Math.round(channel(lo.color, i) * (1 - k) + channel(hi.color, i) * k));
  return `#${mixed.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/** Room the side buttons and shadow need around the body. */
function margins(device: Device, padding: number, shadow: boolean) {
  const proud = (side: Button["side"]) =>
    Math.max(0, ...device.buttons.filter((b) => b.side === side).map((b) => b.protrusion));
  const reach = shadow ? shadowSpec(device).reach : 0;
  const pad = Math.max(padding, reach);
  return {
    top: pad + proud("top"),
    right: pad + proud("right"),
    bottom: pad + proud("bottom"),
    left: pad + proud("left"),
  };
}

function shadowSpec(device: Device) {
  const unit = Math.min(device.body.width, device.body.height);
  const blur = unit * 0.04;
  const dy = unit * 0.035;
  return { blur, dy, reach: Math.ceil(blur * 3 + dy) };
}

/** Where everything lands on the final canvas. */
export function layout(device: Device, options: RenderOptions = {}): FrameLayout {
  const { padding = 0, shadow = false, landscape = false } = options;
  const m = margins(device, padding, shadow);
  const { body, screen, screenInset: inset } = device;
  if (!landscape) {
    return {
      width: Math.ceil(m.left + body.width + m.right),
      height: Math.ceil(m.top + body.height + m.bottom),
      body: { x: m.left, y: m.top, width: body.width, height: body.height },
      screen: { x: m.left + inset.left, y: m.top + inset.top, ...screen, cornerRadius: device.screenCornerRadius },
    };
  }
  // A quarter turn counter-clockwise maps the portrait right edge to the top.
  return {
    width: Math.ceil(m.top + body.height + m.bottom),
    height: Math.ceil(m.right + body.width + m.left),
    body: { x: m.top, y: m.right, width: body.height, height: body.width },
    screen: {
      x: m.top + inset.top,
      y: m.right + inset.right,
      width: screen.height,
      height: screen.width,
      cornerRadius: device.screenCornerRadius,
    },
  };
}

function buttonShape(b: Button, body: Device["body"], rim: number): string {
  // The root tucks under the body so no seam shows at the edge.
  const tuck = rim;
  const t = b.protrusion + tuck;
  const r = Math.min(b.protrusion * 0.8, b.length / 2);
  const box =
    b.side === "left" ? [-b.protrusion, b.offset, t, b.length]
    : b.side === "right" ? [body.width - tuck, b.offset, t, b.length]
    : b.side === "top" ? [b.offset, -b.protrusion, b.length, t]
    : [b.offset, body.height - tuck, b.length, t];
  const [x, y, w, h] = box.map(fmt);
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${fmt(r)}"/>`;
}

/** A flush control sits in the rim as a faint recess. */
function flushButton(b: Button, body: Device["body"], rim: number): string {
  const t = rim * 0.3;
  const box =
    b.side === "left" ? [0, b.offset, t, b.length]
    : b.side === "right" ? [body.width - t, b.offset, t, b.length]
    : b.side === "top" ? [b.offset, 0, b.length, t]
    : [b.offset, body.height - t, b.length, t];
  const [x, y, w, h] = box.map(fmt);
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${fmt(t / 2)}" fill="#000" fill-opacity=".28"/>`;
}

function cutoutShape(c: Cutout, screen: Device["screen"]): string {
  const cx = screen.width / 2;
  switch (c.type) {
    case "none":
      return "";
    case "island":
      return `<rect x="${fmt(cx - c.width / 2)}" y="${fmt(c.top)}" width="${fmt(c.width)}" height="${fmt(c.height)}" rx="${fmt(Math.min(c.width, c.height) / 2)}" fill="#000"/>`;
    case "punch-hole":
      return `<circle cx="${fmt(c.x ?? cx)}" cy="${fmt(c.top + c.diameter / 2)}" r="${fmt(c.diameter / 2)}" fill="#000"/>`;
    case "notch": {
      const x = cx - c.width / 2;
      const r = Math.min(c.cornerRadius, c.width / 2, c.height);
      // Starts above the edge so antialiasing leaves no hairline.
      return `<path d="M${fmt(x)} -2H${fmt(x + c.width)}V${fmt(c.height - r)}a${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(-r)} ${fmt(r)}H${fmt(x + r)}a${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(-r)} ${fmt(-r)}z" fill="#000"/>`;
    }
  }
}

/** Spec in, SVG out. No Node or DOM APIs. */
export function renderSvg(device: Device, options: RenderOptions = {}): string {
  const { src, shadow = false, landscape = false, idPrefix = `ob-${device.id}` } = options;
  const finish = getFinish(device, options.finish);
  const box = layout(device, options);
  const { body, screen, screenInset: inset, rim, cornerSmoothing: smooth } = device;
  const ref = (name: string) => `${escapeXml(idPrefix)}-${name}`;

  const m = margins(device, options.padding ?? 0, shadow);
  const place = landscape
    ? `translate(${fmt(m.top)} ${fmt(m.right + body.width)}) rotate(-90)`
    : `translate(${fmt(m.left)} ${fmt(m.top)})`;

  const screenRadius = device.screenCornerRadius;
  // All contours share the screen's easing length, which keeps the border even.
  const ring = (gap: number) =>
    squirclePath(
      gap, gap, body.width - 2 * gap, body.height - 2 * gap,
      insetRadius(body.cornerRadius, gap), smooth, screenRadius || body.cornerRadius,
    );
  const bodyPath = ring(0);
  const screenPath = squirclePath(0, 0, screen.width, screen.height, screenRadius, smooth);
  // The screen is cut out of the body so an empty frame is see-through.
  const hole = squirclePath(inset.left, inset.top, screen.width, screen.height, screenRadius, smooth);

  // Rings end under the black border. Sharing the screen's edge would let their
  // color bleed through its antialiasing.
  const border = Math.min(inset.top, inset.right, inset.bottom, inset.left) - rim;
  const underBorder = border > 2 ? ring(rim + border / 2) : hole;

  // The edge gradient follows the contour, outside to inside, as nested rings.
  const steps = Math.max(1, Math.min(12, Math.round(rim / 1.75)));
  const rings = Array.from({ length: steps }, (_, i) => {
    const color = mixStops(finish.edgeGradient, steps === 1 ? 0.5 : i / (steps - 1));
    return `<path d="${ring((i / steps) * rim)}${underBorder}" fill="${color}" fill-rule="evenodd"/>`;
  }).join("");
  const sh = shadowSpec(device);
  const proud = device.buttons.filter((b) => b.protrusion > 0);
  const flush = device.buttons.filter((b) => b.protrusion === 0);

  const image =
    src === undefined
      ? ""
      : landscape
        ? `<image href="${escapeXml(src)}" width="${screen.height}" height="${screen.width}" preserveAspectRatio="none" transform="translate(${screen.width} 0) rotate(90)"/>`
        : `<image href="${escapeXml(src)}" width="${screen.width}" height="${screen.height}" preserveAspectRatio="none"/>`;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${box.width}" height="${box.height}" viewBox="0 0 ${box.width} ${box.height}">`,
    `<defs>`,
    `<clipPath id="${ref("screen")}"><path d="${screenPath}"/></clipPath>`,
    shadow
      ? `<filter id="${ref("shadow")}" filterUnits="userSpaceOnUse" x="${fmt(-box.width)}" y="${fmt(-box.height)}" width="${fmt(box.width * 3)}" height="${fmt(box.height * 3)}"><feGaussianBlur stdDeviation="${fmt(sh.blur)}"/></filter>`
      : "",
    `</defs>`,
    shadow
      ? `<g transform="translate(0 ${fmt(sh.dy)})"><g transform="${place}"><path d="${bodyPath}" fill="#000" fill-opacity=".3" filter="url(#${ref("shadow")})"/></g></g>`
      : "",
    `<g transform="${place}">`,
    proud.length
      ? `<g fill="${finish.edgeGradient[0]!.color}">${proud.map((b) => buttonShape(b, body, rim)).join("")}</g>`
      : "",
    // Screen first, frame over it: the frame's inner edge hides the image edge.
    src === undefined
      ? ""
      : `<g transform="translate(${fmt(inset.left)} ${fmt(inset.top)})"><g clip-path="url(#${ref("screen")})"><path d="${screenPath}" fill="#000"/>${image}</g></g>`,
    rings,
    `<path d="${ring(rim)}${hole}" fill="${device.bezelColor}" fill-rule="evenodd"/>`,
    flush.map((b) => flushButton(b, body, rim)).join(""),
    device.cutout.type === "none"
      ? ""
      : `<g transform="translate(${fmt(inset.left)} ${fmt(inset.top)})">${cutoutShape(device.cutout, screen)}</g>`,
    `</g>`,
    `</svg>`,
  ].join("");
}
