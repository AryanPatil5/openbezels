import type { Button, Cutout, Device, Finish } from "../schema.js";
import { backgroundSvg, parseBackground } from "./background.js";
import { chromeSvg } from "../window.js";
import { corners, fmt, insetRadius, squirclePath, type Corners } from "./squircle.js";

export interface RenderOptions {
  /** Finish id. Defaults to the first finish in the spec. */
  finish?: string;
  /** `frameless` drops the body and keeps the rounded screen. */
  style?: "device" | "frameless";
  /** Corner radius of a frameless screen. Defaults to the device's own. */
  radius?: number;
  /** Screenshot URL or data URI. Leave out to get an empty, see-through screen. */
  src?: string;
  /** See `parseBackground`. Transparent by default. */
  background?: string;
  /** Space around the device in screen px. Defaults to 0, or 10% of the body with a background. */
  padding?: number;
  /** Soft drop shadow. On by default for frameless. */
  shadow?: boolean;
  /** Turn the device a quarter turn counter-clockwise. `src` stays upright. */
  landscape?: boolean;
  /** Prefix for element ids, so several frames can share one document. */
  idPrefix?: string;
  /** Draw only what sits behind or in front of the screenshot. */
  part?: "under" | "over";
}

export interface FrameLayout {
  width: number;
  height: number;
  /** Device body on the canvas. */
  body: { x: number; y: number; width: number; height: number };
  /** Screen on the canvas. */
  screen: { x: number; y: number; width: number; height: number; cornerRadius: Corners };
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

/** The finish for one device out of a choice that may name several. */
export function finishFor(device: Device, choice?: string | Readonly<Record<string, string>>): string | undefined {
  if (choice === undefined || typeof choice === "string") return choice;
  const names = new Set([device.id, ...device.aliases]);
  return Object.entries(choice).find(([name]) => names.has(name.toLowerCase()))?.[1];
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

/** The device as drawn: itself, or just its screen when frameless. */
function styled(device: Device, options: RenderOptions): Device {
  if (options.style !== "frameless") return device;
  const { width, height } = device.screen;
  // Uneven corners, as on a laptop or a foldable, look cut off without the body.
  const radius = options.radius ?? Math.max(...corners(device.screenCornerRadius));
  const { stand: _s, chrome: _c, ...rest } = device;
  return {
    ...rest,
    body: { width, height, cornerRadius: radius },
    screenInset: { top: 0, right: 0, bottom: 0, left: 0 },
    screenCornerRadius: radius,
    rim: 0,
    cutout: { type: "none" },
    buttons: [],
  };
}

const wantsShadow = (options: RenderOptions) => options.shadow ?? options.style === "frameless";

/** Room needed around the body, with the device upright. */
function margins(device: Device, options: RenderOptions) {
  const { body, stand } = device;
  const proud = (side: Button["side"]) =>
    Math.max(0, ...device.buttons.filter((b) => b.side === side).map((b) => b.protrusion));
  const wanted =
    options.padding ?? (parseBackground(options.background) ? 0.1 * Math.min(body.width, body.height) : 0);
  if (!(wanted >= 0)) throw new Error(`Padding can't be ${wanted}`);
  const pad = Math.round(Math.max(wanted, wantsShadow(options) ? shadowSpec(device).reach : 0));
  const side = stand ? Math.max(0, Math.ceil((stand.width - body.width) / 2)) : 0;
  return {
    top: pad + proud("top"),
    right: pad + Math.max(side, proud("right")),
    bottom: pad + (stand?.height ?? proud("bottom")),
    left: pad + Math.max(side, proud("left")),
  };
}

function shadowSpec(device: Device) {
  const unit = Math.min(device.body.width, device.body.height);
  const blur = unit * 0.04;
  const dy = unit * 0.035;
  return { blur, dy, reach: Math.ceil(blur * 3 + dy) };
}

/** Where everything lands on the final canvas. */
export function layout(spec: Device, options: RenderOptions = {}): FrameLayout {
  const device = styled(spec, options);
  const { landscape = false } = options;
  const m = margins(device, options);
  const { body, screen, screenInset: inset } = device;
  if (!landscape) {
    return {
      width: Math.ceil(m.left + body.width + m.right),
      height: Math.ceil(m.top + body.height + m.bottom),
      body: { x: m.left, y: m.top, width: body.width, height: body.height },
      screen: { x: m.left + inset.left, y: m.top + inset.top, ...screen, cornerRadius: corners(device.screenCornerRadius) },
    };
  }
  // A quarter turn counter-clockwise maps the portrait right edge to the top.
  const [tl, tr, br, bl] = corners(device.screenCornerRadius);
  return {
    width: Math.ceil(m.top + body.height + m.bottom),
    height: Math.ceil(m.right + body.width + m.left),
    body: { x: m.top, y: m.right, width: body.height, height: body.width },
    screen: {
      x: m.top + inset.top,
      y: m.right + inset.right,
      width: screen.height,
      height: screen.width,
      cornerRadius: [tr, br, bl, tl],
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

/** Flat stand or keyboard base. Its top edge tucks under the body. */
function standShape(device: Device, finish: Finish, fill: string): string {
  const { stand, body } = device;
  if (!stand) return "";
  const cx = body.width / 2;
  const top = body.height;
  const dark = finish.edgeGradient[0]!.color;
  if (stand.type === "laptop") {
    const { width: w, height: h } = stand;
    const r = h * 0.75;
    const lip = { w: w * 0.13, h: h * 0.34 };
    return (
      `<path d="M${fmt(cx - w / 2)} ${fmt(top)}h${fmt(w)}v${fmt(h - r)}a${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(-r)} ${fmt(r)}h${fmt(2 * r - w)}a${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(-r)} ${fmt(-r)}z" fill="${fill}"/>` +
      `<path d="M${fmt(cx - lip.w / 2)} ${fmt(top)}h${fmt(lip.w)}a${fmt(lip.h)} ${fmt(lip.h)} 0 0 1 ${fmt(-lip.h)} ${fmt(lip.h)}h${fmt(2 * lip.h - lip.w)}a${fmt(lip.h)} ${fmt(lip.h)} 0 0 1 ${fmt(-lip.h)} ${fmt(-lip.h)}z" fill="${dark}" fill-opacity=".55"/>`
    );
  }
  const { width: w, height: h } = stand;
  const foot = h * 0.09;
  const neck = w * 0.62;
  return (
    `<rect x="${fmt(cx - neck / 2)}" y="${fmt(top - device.rim)}" width="${fmt(neck)}" height="${fmt(h - foot / 2 + device.rim)}" fill="${fill}"/>` +
    `<rect x="${fmt(cx - w / 2)}" y="${fmt(top + h - foot)}" width="${fmt(w)}" height="${fmt(foot)}" rx="${fmt(foot * 0.45)}" fill="${fill}"/>` +
    `<rect x="${fmt(cx - w / 2)}" y="${fmt(top + h - foot * 0.3)}" width="${fmt(w)}" height="${fmt(foot * 0.3)}" rx="${fmt(foot * 0.15)}" fill="${dark}" fill-opacity=".5"/>`
  );
}

/** Spec in, SVG out. No Node or DOM APIs. */
export function renderSvg(spec: Device, options: RenderOptions = {}): string {
  const device = styled(spec, options);
  const { src, landscape = false, idPrefix = `ob-${device.id}` } = options;
  const shadow = wantsShadow(options);
  // Bodies have a black border for the screenshot's edge to sit on. Others don't.
  const solid = options.style !== "frameless" && !device.chrome;
  const finish = getFinish(device, options.finish);
  const box = layout(spec, options);
  const { body, screen, screenInset: inset, rim, cornerSmoothing: smooth } = device;
  const ref = (name: string) => `${escapeXml(idPrefix)}-${name}`;

  const m = margins(device, options);
  const place = landscape
    ? `translate(${fmt(m.top)} ${fmt(m.right + body.width)}) rotate(-90)`
    : `translate(${fmt(m.left)} ${fmt(m.top)})`;

  const screenRadius = device.screenCornerRadius;
  // All contours share the screen's easing length, which keeps the border even.
  const ring = (gap: number) =>
    squirclePath(
      gap, gap, body.width - 2 * gap, body.height - 2 * gap,
      insetRadius(body.cornerRadius, gap), smooth, screenRadius,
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

  // With a stand the metal is lit from above, so its light runs top to bottom.
  const standFill = device.stand
    ? `<linearGradient id="${ref("stand")}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${fmt(body.height)}" y2="${fmt(body.height + device.stand.height)}"><stop offset="0" stop-color="${mixStops(finish.edgeGradient, 0.2)}"/><stop offset=".25" stop-color="${finish.bodyColor}"/><stop offset="1" stop-color="${mixStops(finish.edgeGradient, 0.12)}"/></linearGradient>`
    : "";
  const chrome = device.chrome && chromeSvg(device, finish, hole, ref("chrome"));
  const background = parseBackground(options.background);
  const bg = background && backgroundSvg(background, box.width, box.height, ref("bg"));
  const under = options.part !== "over";
  const over = options.part !== "under";
  // The screenshot and the border share an antialiased edge. Black behind both
  // keeps the canvas from showing through it.
  const backing =
    (src !== undefined || options.part === "under")
      && solid
      ? `<path d="${squirclePath(inset.left - 2, inset.top - 2, screen.width + 4, screen.height + 4, insetRadius(screenRadius, -2), smooth, screenRadius)}" fill="#000"/>`
      : "";

  const image =
    src === undefined
      ? ""
      : landscape
        ? `<image href="${escapeXml(src)}" width="${screen.height}" height="${screen.width}" preserveAspectRatio="none" transform="translate(${screen.width} 0) rotate(90)"/>`
        : `<image href="${escapeXml(src)}" width="${screen.width}" height="${screen.height}" preserveAspectRatio="none"/>`;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${box.width}" height="${box.height}" viewBox="0 0 ${box.width} ${box.height}">`,
    `<defs>`,
    under && bg ? bg.defs : "",
    over ? standFill : "",
    over && chrome ? chrome.defs : "",
    src === undefined ? "" : `<clipPath id="${ref("screen")}"><path d="${screenPath}"/></clipPath>`,
    shadow
      ? `<filter id="${ref("shadow")}" filterUnits="userSpaceOnUse" x="${fmt(-sh.reach)}" y="${fmt(-sh.reach)}" width="${fmt(body.width + 2 * sh.reach)}" height="${fmt(body.height + 2 * sh.reach)}"><feGaussianBlur stdDeviation="${fmt(sh.blur)}"/></filter>`
      : "",
    `</defs>`,
    under && bg ? bg.rect : "",
    shadow && under
      ? `<g transform="translate(0 ${fmt(sh.dy)})"><g transform="${place}"><path d="${bodyPath}" fill="#000" fill-opacity=".3" filter="url(#${ref("shadow")})"/></g></g>`
      : "",
    `<g transform="${place}">`,
    under ? backing : "",
    over ? standShape(device, finish, `url(#${ref("stand")})`) : "",
    proud.length && over
      ? `<g fill="${mixStops(finish.edgeGradient, 0.1)}">${proud.map((b) => buttonShape(b, body, rim)).join("")}</g>`
      : "",
    // Screen first, frame over it: the frame's inner edge hides the image edge.
    src === undefined
      ? ""
      : `<g transform="translate(${fmt(inset.left)} ${fmt(inset.top)})"><g clip-path="url(#${ref("screen")})">${image}</g></g>`,
    over && chrome ? chrome.shapes : "",
    over && solid ? rings : "",
    over && solid ? `<path d="${ring(rim)}${hole}" fill="${device.bezelColor}" fill-rule="evenodd"/>` : "",
    over ? flush.map((b) => flushButton(b, body, rim)).join("") : "",
    device.cutout.type === "none" || !over
      ? ""
      : `<g transform="translate(${fmt(inset.left)} ${fmt(inset.top)})">${cutoutShape(device.cutout, screen)}</g>`,
    `</g>`,
    `</svg>`,
  ].join("");
}
