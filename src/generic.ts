import type { Cutout, Device, Finish } from "./schema.js";
import { isWindowId, WINDOW_IDS, windowDevice, type WindowId } from "./window.js";

const HARDWARE_IDS = ["generic-phone", "generic-tablet", "generic-laptop", "generic-desktop"] as const;
type HardwareId = (typeof HARDWARE_IDS)[number];
export type GenericId = HardwareId | WindowId;
export const GENERIC_IDS: readonly GenericId[] = [...HARDWARE_IDS, ...WINDOW_IDS];

export interface GenericOptions {
  /** Screen corner radius in px. */
  radius?: number;
  cutout?: Cutout["type"];
  /** Text in the address field of `generic-browser`. */
  url?: string;
}

export const isGenericId = (id: string): id is GenericId => (GENERIC_IDS as readonly string[]).includes(id);

const finish = (id: string, label: string, bodyColor: string, colors: string[]): Finish => ({
  id,
  label,
  bodyColor,
  edgeGradient: colors.map((color, i) => ({ at: [0, 0.14, 0.4, 0.75, 1][i]!, color })),
});

const FINISHES = [
  finish("black", "Black", "#2b2c30", ["#131417", "#2b2c30", "#54565c", "#36383d", "#0f1013"]),
  finish("silver", "Silver", "#d9dadc", ["#8f9195", "#c9cacd", "#f1f1f2", "#dcdddf", "#86888c"]),
];

const NAMES: Record<HardwareId, string> = {
  "generic-phone": "Generic phone",
  "generic-tablet": "Generic tablet",
  "generic-laptop": "Generic laptop",
  "generic-desktop": "Generic desktop",
};

/** Handhelds are drawn upright and turned for landscape shots. The rest never turn. */
export const genericTurns = (id: GenericId) => id === "generic-phone" || id === "generic-tablet";

function cutoutFor(type: Cutout["type"], short: number): Cutout {
  const px = (share: number) => Math.round(short * share);
  switch (type) {
    case "none": return { type };
    case "island": return { type, width: px(0.31), height: px(0.09), top: px(0.034) };
    case "punch-hole": return { type, diameter: px(0.075), top: px(0.04) };
    case "notch": return { type, width: px(0.5), height: px(0.085), cornerRadius: px(0.055) };
  }
}

/** A frame for any screen size. Pass the screenshot's own width and height. */
export function genericDevice(id: GenericId, width: number, height: number, options: GenericOptions = {}): Device {
  if (isWindowId(id)) return windowDevice(id, width, height, options);
  const turned = genericTurns(id) && width > height;
  const screen = turned ? { width: height, height: width } : { width, height };
  const short = Math.min(width, height);
  const px = (share: number) => Math.max(1, Math.round(short * share));

  const shape = {
    "generic-phone": { inset: px(0.04), chin: 0, rim: px(0.017), radius: px(0.14) },
    "generic-tablet": { inset: px(0.042), chin: 0, rim: px(0.008), radius: px(0.028) },
    "generic-laptop": { inset: px(0.026), chin: px(0.014), rim: px(0.006), radius: px(0.012) },
    "generic-desktop": { inset: px(0.024), chin: 0, rim: px(0.006), radius: px(0.004) },
  }[id];
  const radius = Math.round(Math.min(Math.max(0, options.radius ?? shape.radius), short / 2));
  const inset = { top: shape.inset, right: shape.inset, bottom: shape.inset + shape.chin, left: shape.inset };
  const body = {
    width: screen.width + inset.left + inset.right,
    height: screen.height + inset.top + inset.bottom,
    cornerRadius: radius + shape.inset,
  };
  const buttons: Device["buttons"] =
    id === "generic-phone"
      ? [
          { side: "right", offset: Math.round(body.height * 0.24), length: Math.round(body.height * 0.1), protrusion: px(0.006) },
          { side: "left", offset: Math.round(body.height * 0.2), length: Math.round(body.height * 0.065), protrusion: px(0.006) },
          { side: "left", offset: Math.round(body.height * 0.28), length: Math.round(body.height * 0.065), protrusion: px(0.006) },
        ]
      : [];
  const stand: Device["stand"] =
    id === "generic-laptop"
      ? { type: "laptop", width: Math.round(body.width * 1.17), height: px(0.032) }
      : id === "generic-desktop"
        ? { type: "desktop", width: Math.round(body.width * 0.3), height: px(0.24) }
        : undefined;

  return {
    id,
    displayName: NAMES[id],
    platform: "generic",
    year: 2026,
    screen,
    body,
    screenInset: inset,
    screenCornerRadius: radius,
    rim: shape.rim,
    cornerSmoothing: 0.6,
    bezelColor: "#050506",
    cutout: cutoutFor(options.cutout ?? "none", short),
    buttons,
    ...(stand && { stand }),
    finishes: FINISHES,
    aliases: [],
    sources: [],
    checkedAt: "2026-12-01",
    verified: true,
    unverified: [],
  };
}

/** The generic frame that suits a screen of this shape best. */
export function closestGeneric(width: number, height: number): HardwareId {
  const ratio = width / height;
  if (ratio < 1 / 1.7) return "generic-phone";
  if (ratio < 1.45) return "generic-tablet";
  if (ratio < 1.7) return "generic-laptop";
  if (ratio < 1.9) return "generic-desktop";
  return "generic-phone";
}
