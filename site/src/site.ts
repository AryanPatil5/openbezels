import { GENERIC_IDS, genericDevice, getDevice, listDevices, type Device } from "openbezels/core";

export const BASE = import.meta.env.BASE_URL;
export const REPO = "https://github.com/AryanPatil5/openbezels";

/** Generic frames need a screen, so the site picks a typical one. */
const GENERIC_SIZE: Record<string, [number, number]> = {
  "generic-phone": [1080, 2400],
  "generic-tablet": [1600, 2560],
  "generic-laptop": [2880, 1800],
  "generic-desktop": [2560, 1440],
  "generic-browser": [2880, 1800],
  "generic-window": [2880, 1800],
};

const ORDER = ["ios", "android", "ipados", "macos", "watchos"];
export const devices: Device[] = listDevices().sort(
  (a, b) => ORDER.indexOf(a.platform) - ORDER.indexOf(b.platform) || b.year - a.year || a.displayName.localeCompare(b.displayName),
);
export const generics: Device[] = GENERIC_IDS.map((id) => {
  const [w, h] = GENERIC_SIZE[id]!;
  return genericDevice(id, w, h, { url: "example.com" });
});
export const everything: Device[] = [...devices, ...generics];

/** A frame by id, sized for a screenshot when it's a generic one. */
export function frameFor(id: string, shot?: { width: number; height: number }): Device {
  const real = getDevice(id);
  if (real) return real;
  const generic = generics.find((d) => d.id === id) ?? generics[0]!;
  return shot ? genericDevice(generic.id as never, shot.width, shot.height, { url: "example.com" }) : generic;
}

/** "iPhone Duo (outer display)" reads better as "iPhone Duo outer" in a heading. */
export const shortName = (d: Device) => d.displayName.replace(/ \((\w+) display\)/, " $1");

export const pageTitle = (d: Device) => `Free ${d.displayName} frame (SVG/PNG, MIT)`;
export const pageDescription = (d: Device) =>
  `Frame a screenshot in ${/^(iPad|iPhone|Apple|MacBook|Galaxy|Pixel)/.test(d.displayName) ? (/^(i|A)/.test(d.displayName) ? "an" : "a") : "a"} ${d.displayName} in your browser, or download the frame as SVG or PNG. Drawn in code, MIT licensed. Nothing is uploaded.`;
