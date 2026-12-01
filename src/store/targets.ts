import { STORE_TARGETS } from "../generated/stores.js";
import type { Device } from "../schema.js";
import type { Form, StoreTarget } from "./schema.js";

export type { Form, StoreTarget } from "./schema.js";

export function listStoreTargets(): StoreTarget[] {
  return [...STORE_TARGETS];
}

const APPLE = new Set(["ios", "ipados", "macos", "watchos"]);

/** What a device's screenshots can stand in for. */
export function describe(device: Device): { platform: "apple" | "android" | "any"; form: Form } {
  const platform = APPLE.has(device.platform) ? "apple" : device.platform === "android" ? "android" : "any";
  const form: Form =
    device.id === "iphone-duo-outer" ? "foldable-outer"
    : device.id === "iphone-duo-inner" ? "foldable-inner"
    : device.platform === "ipados" ? "tablet"
    : device.platform === "macos" ? "laptop"
    : device.platform === "watchos" ? "watch"
    : device.chrome ? "window"
    : device.platform === "generic" ? (device.id.replace("generic-", "") as Form)
    : "phone";
  return { platform, form };
}

export const suits = (target: StoreTarget, device: Device, anyPlatform = false): boolean => {
  const { platform, form } = describe(device);
  return target.forms.includes(form) && (anyPlatform || platform === "any" || target.platforms.includes(platform));
};

export interface Selection {
  targets: StoreTarget[];
  /** Stores asked for by name. Screenshots from the other platform are let through. */
  stores: ReadonlySet<string>;
  /** Targets asked for by id. */
  named: ReadonlySet<string>;
}

/**
 * `all` is every required and recommended target. `appstore` and `play` narrow
 * that to one store. Anything else is a target id. Commas combine them.
 */
export function selectTargets(spec: string | readonly string[]): Selection {
  const words = (typeof spec === "string" ? spec.split(",") : [...spec]).map((w) => w.trim().toLowerCase()).filter(Boolean);
  const chosen = new Set<StoreTarget>();
  const stores = new Set<string>();
  const named = new Set<string>();
  for (const word of words) {
    const group = STORE_TARGETS.filter((t) => t.level !== "optional" && (word === "all" || t.store === word));
    const exact = STORE_TARGETS.find((t) => t.id === word || t.folder === word);
    if (!exact && group.length === 0)
      throw new Error(`Unknown store target "${word}". Use all, appstore, play, or one of: ${STORE_TARGETS.map((t) => t.id).join(", ")}`);
    if (exact) named.add(exact.id);
    else if (word !== "all") stores.add(word);
    for (const t of exact ? [exact] : group) chosen.add(t);
  }
  if (chosen.size === 0) throw new Error("Name at least one store target, or all.");
  return { targets: STORE_TARGETS.filter((t) => chosen.has(t)), stores, named };
}

/** The size to export for a screenshot of this shape. */
export function canvasSize(target: StoreTarget, shot: { width: number; height: number }): { width: number; height: number } {
  // A bare screenshot already at an accepted size keeps it.
  if (target.style === "fill") {
    const same = target.sizes.find((s) => s.width === shot.width && s.height === shot.height);
    if (same) return same;
  }
  const wide = shot.width > shot.height;
  return target.sizes.find((s) => s.width > s.height === wide) ?? target.sizes[0]!;
}
