import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { getDevice } from "../detect.js";
import { isGenericId } from "../generic.js";
import { planJobs, runJobs, type Outcome } from "./batch.js";
import { exportStore, type StoreResult } from "./store.js";

export const CONFIG_FILE = "openbezels.config.json";

const look = {
  title: z.string().optional(),
  /** Headlines by file name, with or without its extension. */
  titles: z.record(z.string(), z.string()).optional(),
  background: z.string().optional(),
};

export const configSchema = z.strictObject({
  $schema: z.string().optional(),
  /** Screenshot or folder, relative to this file. */
  input: z.string().default("./screenshots"),
  out: z.string().optional(),
  /** Use this device for every screenshot. */
  device: z.string().optional(),
  /** Devices to prefer when several share a resolution. */
  devices: z.array(z.string()).optional(),
  /** One finish, or a finish per device. */
  finish: z.union([z.string(), z.record(z.string(), z.string())]).optional(),
  style: z.enum(["device", "frameless"]).optional(),
  padding: z.number().nonnegative().optional(),
  shadow: z.boolean().optional(),
  radius: z.number().nonnegative().optional(),
  cutout: z.enum(["none", "island", "punch-hole", "notch"]).optional(),
  url: z.string().optional(),
  /** Folder of your own bezel PNGs, relative to this file. */
  bezels: z.string().optional(),
  /** Store targets. Without this, plain framed images are made. */
  store: z.union([z.string(), z.array(z.string()).min(1)]).optional(),
  titleFont: z.string().optional(),
  titleColor: z.string().optional(),
  titleSize: z.number().positive().optional(),
  ...look,
  /** A folder per locale, with its own headlines. */
  locales: z.record(z.string(), z.strictObject({ input: z.string().optional(), ...look })).optional(),
});

export type Config = z.infer<typeof configSchema>;

export async function loadConfig(file: string): Promise<Config> {
  if (!existsSync(file)) throw new Error(`No config file at ${file}.`);
  let json: unknown;
  try {
    json = JSON.parse(await readFile(file, "utf8"));
  } catch (e) {
    throw new Error(`${file} isn't valid JSON: ${e instanceof Error ? e.message : String(e)}`);
  }
  const result = configSchema.safeParse(json);
  if (!result.success) {
    const lines = result.error.issues.map((i) => `  ${i.path.join(".") || "(root)"}: ${i.message}`);
    throw new Error(`${file} has problems:\n${lines.join("\n")}`);
  }
  const { devices = [], finish, bezels } = result.data;
  // With bezels of your own, the device name is matched against file names.
  const device = bezels ? undefined : result.data.device;
  const names = [...devices, ...(device ? [device] : []), ...(typeof finish === "object" ? Object.keys(finish) : [])];
  const unknown = names.filter((n) => !getDevice(n) && !isGenericId(n));
  if (unknown.length) throw new Error(`${file} names unknown device${unknown.length > 1 ? "s" : ""} ${unknown.join(", ")}. Run "openbezels list" to see them all.`);
  return result.data;
}

export interface ConfigResult {
  out: string;
  frames: Outcome[];
  store?: StoreResult;
}

/** Run everything a config file describes. Paths are relative to `base`. */
export async function runConfig(config: Config, base = process.cwd()): Promise<ConfigResult> {
  const { $schema: _, input, out, locales, store, title, titles, titleFont, titleColor, titleSize, background, bezels, ...rest } = config;
  const output = path.resolve(base, out ?? (store ? "store" : "framed"));
  const passes = locales
    ? Object.entries(locales).map(([locale, own]) => ({ locale, own, input: path.resolve(base, own.input ?? path.join(input, locale)) }))
    : [{ locale: undefined, own: undefined, input: path.resolve(base, input) }];

  const result: ConfigResult = { out: output, frames: [] };
  const font = titleFont && /[\\/.]/.test(titleFont) ? path.resolve(base, titleFont) : titleFont;
  for (const pass of passes) {
    const bg = pass.own?.background ?? background;
    const shared = { ...rest, ...(bezels && { bezels: path.resolve(base, bezels) }), ...(bg !== undefined && { background: bg }) };
    if (!store) {
      const jobs = await planJobs(pass.input, pass.locale ? path.join(output, pass.locale) : output);
      result.frames.push(...(await runJobs(jobs, shared)));
      continue;
    }
    const headline = pass.own?.title ?? title;
    const done = await exportStore({
      ...shared,
      input: pass.input,
      out: output,
      store,
      ...(pass.locale && { locale: pass.locale }),
      ...(headline !== undefined || titles || pass.own?.titles
        ? {
            title: {
              text: headline ?? "",
              ...(font && { font }),
              ...(titleColor && { color: titleColor }),
              ...(titleSize && { size: titleSize }),
            },
            titles: { ...titles, ...pass.own?.titles },
          }
        : {}),
    });
    const all = (result.store ??= { files: [], errors: [], notes: [] });
    all.files.push(...done.files);
    all.errors.push(...done.errors);
    all.notes.push(...done.notes.filter((n) => !all.notes.includes(n)));
  }
  return result;
}
