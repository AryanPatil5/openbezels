/** Scaffold a device spec from the numbers on a maker's spec page. See CONTRIBUTING.md. */
import { existsSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { parseDevice, type Device } from "../src/schema.js";

const USAGE = `Usage:
  pnpm new-device --name "Example Phone 2" --platform android --year 2026 \\
    --screen 1080x2400 --ppi 420 --body 71.5x155.0 \\
    --finish "Black:#222326" --finish "Sand:#d8cbb4" \\
    --source https://example.com/specs

  --body is the body in mm, width x height, the same way up as --screen.
  --corner  screen corner radius in px, if a source gives it
  --cutout  none, island, punch-hole or notch (default: none)
  --id      defaults to the name in kebab-case`;

const toHex = (v: number[]) => `#${v.map((c) => Math.round(Math.max(0, Math.min(255, c))).toString(16).padStart(2, "0")).join("")}`;

/** A plain metal edge from one color: dark outline, highlight, dark inner lip. */
export function edgeFrom(color: string): Device["finishes"][number]["edgeGradient"] {
  const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  const shade = (k: number) => toHex(rgb.map((c) => (k < 0 ? c * (1 + k) : c + (255 - c) * k)));
  return [[0, -0.5], [0.14, -0.08], [0.4, 0.32], [0.75, 0.04], [1, -0.56]].map(([at, k]) => ({ at: at!, color: shade(k!) }));
}

const pair = (text: string | undefined, what: string): [number, number] => {
  const m = /^(\d+(?:\.\d+)?)x(\d+(?:\.\d+)?)$/i.exec(text ?? "");
  if (!m) throw new Error(`--${what} should look like 1080x2400.`);
  return [Number(m[1]), Number(m[2])];
};

export function scaffold(argv: string[]): Device {
  const { values: v } = parseArgs({
    args: argv,
    options: {
      name: { type: "string" }, id: { type: "string" }, platform: { type: "string" }, year: { type: "string" }, screen: { type: "string" },
      ppi: { type: "string" }, body: { type: "string" }, corner: { type: "string" }, cutout: { type: "string", default: "none" },
      finish: { type: "string", multiple: true }, source: { type: "string", multiple: true },
    },
  });
  for (const key of ["name", "platform", "year", "screen", "ppi", "body", "finish", "source"] as const) if (!v[key]) throw new Error(`Missing --${key}.`);
  const [sw, sh] = pair(v.screen, "screen");
  const [mmW, mmH] = pair(v.body, "body");
  const perMm = Number(v.ppi) / 25.4;
  const border = (body: number, screen: number, side: string) => {
    const total = body * perMm - screen;
    if (total < 2 || total > screen * 0.35)
      throw new Error(`The body leaves ${Math.round(total)} px of border across its ${side}. Check --body (mm, same way up as --screen), --screen and --ppi.`);
    return Math.round(total / 2);
  };
  const x = border(mmW, sw, "width");
  const y = border(mmH, sh, "height");
  const short = Math.min(sw, sh);
  const corner = v.corner ? Number(v.corner) : Math.round(short * (short > 1500 ? 0.028 : 0.14));
  const px = (k: number) => Math.round(short * k);
  const cutouts: Record<string, Device["cutout"]> = {
    none: { type: "none" },
    island: { type: "island", width: px(0.31), height: px(0.09), top: px(0.034) },
    "punch-hole": { type: "punch-hole", diameter: px(0.07), top: px(0.04) },
    notch: { type: "notch", width: px(0.4), height: px(0.08), cornerRadius: px(0.05) },
  };
  const cutout = cutouts[v.cutout];
  if (!cutout) throw new Error(`--cutout should be one of ${Object.keys(cutouts).join(", ")}.`);
  const flag = (field: string, note: string) => ({ field, note });
  const unverified = [
    flag("body.cornerRadius", "Not published. Derived as the screen corner radius plus the border so the two curves stay concentric."),
    ...(v.corner ? [] : [flag("screenCornerRadius", "Not published. Placeholder to adjust by eye.")]),
    flag("screenInset", `Totals are derived from the body size (${mmW} x ${mmH} mm) and panel size at ${v.ppi} ppi, rounded to whole pixels. An even split per axis is assumed.`),
    flag("rim", "Not published. The split between metal edge and black border was chosen by eye."),
    flag("cornerSmoothing", "Not published. Chosen by eye."),
    ...(v.cutout === "none" ? [] : [flag("cutout", "Placeholder to adjust. Not from a source yet.")]),
    flag("finishes.colors", "Finish names are from the maker. The hex values are original approximations."),
  ];
  const device = {
    id: v.id ?? v.name!.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    displayName: v.name!,
    platform: v.platform,
    year: Number(v.year),
    screen: { width: sw, height: sh },
    body: { width: sw + 2 * x, height: sh + 2 * y, cornerRadius: corner + Math.min(x, y) },
    screenInset: { top: y, right: x, bottom: y, left: x },
    screenCornerRadius: corner,
    rim: Math.max(1, Math.round(Math.min(x, y) * 0.42)),
    cornerSmoothing: v.platform === "android" ? 0.4 : 0.6,
    bezelColor: "#050506",
    cutout,
    buttons: [],
    finishes: v.finish!.map((f) => {
      const m = /^(.+):(#[0-9a-f]{6})$/i.exec(f);
      if (!m) throw new Error(`--finish should look like "Silver:#d9dadc".`);
      return { id: m[1]!.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-"), label: m[1]!.trim(), bodyColor: m[2]!.toLowerCase(), edgeGradient: edgeFrom(m[2]!) };
    }),
    aliases: [],
    sources: v.source!,
    checkedAt: new Date().toISOString().slice(0, 10),
    verified: false,
    unverified,
  };
  return parseDevice(device, device.id);
}

if (process.argv[1]?.endsWith("new-device.ts")) {
  try {
    const device = scaffold(process.argv.slice(2).filter((a) => a !== "--"));
    const path = `specs/devices/${device.id}.json`;
    if (existsSync(path)) throw new Error(`${path} already exists.`);
    const json = JSON.stringify(device, null, 2).replace(/\{\n\s+([^{}[\]]*?)\n\s+\}/g, (all, body: string) => {
      const line = `{ ${body.replace(/\n\s+/g, " ")} }`;
      return line.length < 100 ? line : all;
    });
    writeFileSync(path, `${json}\n`);
    console.log(`Wrote ${path}.\nNext: add buttons, adjust the flagged numbers, then run\n  pnpm gen && pnpm preview ${device.id}`);
  } catch (e) {
    console.error(`${(e as Error).message}\n\n${USAGE}`);
    process.exit(1);
  }
}
