import { DEVICES } from "./generated/devices.js";
import { closestGeneric, genericDevice, genericTurns, isGenericId, GENERIC_IDS, type GenericOptions } from "./generic.js";
import type { Device } from "./schema.js";

export interface Detection {
  device: Device;
  landscape: boolean;
  match: "exact" | "generic";
  /** Every device with this resolution, best first. Empty for a generic match. */
  candidates: Device[];
}

const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Newest first. Within a year the order in `DEVICES` decides. */
const byNewest = (a: Device, b: Device) => b.year - a.year;

export function listDevices(): Device[] {
  return [...DEVICES];
}

/** Look a device up by id, alias or display name. */
export function getDevice(name: string): Device | undefined {
  const k = key(name);
  return DEVICES.find((d) => d.id === k || d.aliases.includes(k) || key(d.displayName) === k);
}

/** Phones and tablets turn. Macs and watches are always shown one way up. */
export const canTurn = (device: Device): boolean =>
  device.platform === "generic"
    ? isGenericId(device.id) && genericTurns(device.id)
    : device.platform !== "macos" && device.platform !== "watchos";

/** Whether a screenshot of this size was taken with the device on its side. */
const turnedFor = (device: Device, width: number, height: number) =>
  width !== height && width > height !== device.screen.width > device.screen.height;

export function detectDevice(
  width: number,
  height: number,
  options: GenericOptions & {
    devices?: readonly Device[];
    /** Ids to choose first when several devices share the resolution. */
    prefer?: readonly string[];
  } = {},
): Detection {
  if (!(width > 0 && height > 0)) throw new Error(`Not a screenshot size: ${width} x ${height}`);
  const { devices = DEVICES, prefer = [], ...generic } = options;
  const rank = (d: Device) => {
    const i = prefer.findIndex((name) => getDevice(name)?.id === d.id);
    return i === -1 ? prefer.length : i;
  };
  const candidates = devices
    .filter((d) =>
      [d.screen, ...(d.screenshotSizes ?? [])].some(
        (s) => (s.width === width && s.height === height) || (canTurn(d) && s.width === height && s.height === width),
      ),
    )
    .sort((a, b) => rank(a) - rank(b) || byNewest(a, b));
  const best = candidates[0];
  if (best) return { device: best, landscape: turnedFor(best, width, height), match: "exact", candidates };
  const id = closestGeneric(width, height);
  return {
    device: genericDevice(id, width, height, generic),
    landscape: genericTurns(id) && width > height,
    match: "generic",
    candidates: [],
  };
}

/** Pair a screenshot with a device chosen by name. Throws when it doesn't fit. */
export function fitDevice(name: string, width: number, height: number, generic: GenericOptions = {}): Detection {
  const id = key(name);
  if (isGenericId(id))
    return {
      device: genericDevice(id, width, height, generic),
      landscape: genericTurns(id) && width > height,
      match: "generic",
      candidates: [],
    };
  const device = getDevice(name);
  if (!device) {
    const known = [...DEVICES.map((d) => d.id), ...GENERIC_IDS];
    throw new Error(`Unknown device "${name}". Available: ${known.join(", ")}`);
  }
  const landscape = canTurn(device) && turnedFor(device, width, height);
  const [w, h] = landscape ? [device.screen.height, device.screen.width] : [device.screen.width, device.screen.height];
  // Scaled-down shots are fine. Stretching one to a different shape is not.
  if (Math.abs(width / height / (w / h) - 1) > 0.01)
    throw new Error(
      `A ${width} x ${height} screenshot doesn't fit ${device.displayName} (${w} x ${h}). ` +
        `Drop --device to auto-detect, or use --device ${closestGeneric(width, height)}.`,
    );
  return { device, landscape, match: "exact", candidates: [device] };
}
