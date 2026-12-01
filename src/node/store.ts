import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import sharp, { type Sharp } from "sharp";
import { detectDevice, fitDevice } from "../detect.js";
import { genericDevice, genericTurns, type GenericId, type GenericOptions } from "../generic.js";
import { finishFor, layout } from "../render/svg.js";
import { storeLayout, type TitleOptions } from "../render/store.js";
import type { Device } from "../schema.js";
import { canvasSize, describe, selectTargets, suits, type StoreTarget } from "../store/targets.js";
import { planJobs, pool } from "./batch.js";
import { titleFont } from "./fonts.js";
import { BezelFolder, compositeBezel } from "./bezels.js";
import { Compositor, imageSize } from "./raster.js";

export interface StoreOptions extends GenericOptions {
  /** Screenshot or folder of screenshots. Subfolders, such as locales, are kept. */
  input: string;
  /** Output folder. */
  out: string;
  /** Target ids, `all`, `appstore` or `play`. */
  store: string | readonly string[];
  device?: string;
  /** Devices to choose first when several share a resolution. */
  devices?: readonly string[];
  /** One finish, or a finish per device id. */
  finish?: string | Readonly<Record<string, string>>;
  /** Folder to put under each target, for a run that covers one locale. */
  locale?: string;
  style?: "device" | "frameless";
  background?: string;
  padding?: number;
  shadow?: boolean;
  /** Folder of bezel PNGs of your own to use instead of drawn frames. */
  bezels?: string;
  title?: string | TitleOptions;
  /** Headlines by file name, with or without its extension. */
  titles?: Readonly<Record<string, string>>;
}

export interface StoreFile {
  input: string;
  output: string;
  target: StoreTarget;
  device: Device;
}

export interface StoreResult {
  files: StoreFile[];
  errors: { input: string; target?: StoreTarget; error: Error }[];
  /** Store advice and choices worth knowing, each once. */
  notes: string[];
}

/** Check finished bytes against what the store accepts. Throws on any mismatch. */
export async function validateStoreImage(bytes: Buffer, target: StoreTarget): Promise<void> {
  const problems: string[] = [];
  const meta = await sharp(bytes).metadata().catch(() => undefined);
  if (!meta) throw new Error(`${target.label}: the output isn't a readable image.`);
  const { width, height, format, hasAlpha } = meta;
  if (!target.sizes.some((s) => s.width === width && s.height === height))
    problems.push(`${width} x ${height} isn't accepted (${target.sizes.map((s) => `${s.width} x ${s.height}`).join(", ")})`);
  if (!(target.formats as string[]).includes(format)) problems.push(`${format} isn't accepted (${target.formats.join(", ")})`);
  if (hasAlpha && !target.alpha) problems.push("it has an alpha channel");
  if (target.maxBytes && bytes.length > target.maxBytes)
    problems.push(`${bytes.length} bytes is over the limit of ${target.maxBytes}`);
  if (problems.length) throw new Error(`Not valid for ${target.label}: ${problems.join("; ")}.`);
}

/** Opaque PNG, or JPEG when the PNG is too big for the store. */
async function encode(image: Sharp, target: StoreTarget): Promise<{ bytes: Buffer; ext: string }> {
  const { data, info } = await image.removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const raw = () => sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels as 3 } });
  const png = await raw().png({ compressionLevel: 9 }).toBuffer();
  if (!target.maxBytes || png.length <= target.maxBytes) return { bytes: png, ext: "png" };
  for (const quality of [95, 90, 82]) {
    const jpeg = await raw().jpeg({ quality, chromaSubsampling: "4:4:4" }).toBuffer();
    if (jpeg.length <= target.maxBytes) return { bytes: jpeg, ext: "jpg" };
  }
  throw new Error(`Can't get under ${target.label}'s limit of ${target.maxBytes} bytes.`);
}

export class StoreRenderer {
  private readonly compositor = new Compositor();
  private readonly canvases = new Map<string, { data: Buffer; width: number; height: number; area: ReturnType<typeof storeLayout>["area"] }>();

  private canvas(size: { width: number; height: number }, options: Pick<StoreOptions, "background" | "padding" | "title">, wideShot: boolean) {
    const title = typeof options.title === "string" ? { text: options.title } : options.title;
    const key = JSON.stringify([size, options.background, options.padding, title, wideShot]);
    let found = this.canvases.get(key);
    if (!found) {
      const font = title?.text.trim() ? titleFont(title) : undefined;
      font?.check();
      const made = storeLayout(
        size,
        {
          wideShot,
          ...(options.background !== undefined && { background: options.background }),
          ...(options.padding !== undefined && { padding: options.padding }),
          ...(font && { title: font.title }),
        },
        font?.measure ?? (() => 0),
      );
      const image = new Resvg(made.svg, { font: font?.setup ?? { loadSystemFonts: false } }).render();
      found = { data: image.pixels, width: image.width, height: image.height, area: made.area };
      this.canvases.set(key, found);
    }
    return found;
  }

  async render(
    input: string | Buffer,
    target: StoreTarget,
    device: Device,
    landscape: boolean,
    options: Omit<StoreOptions, "input" | "out" | "store" | "device" | "devices" | "finish" | "locale" | "titles" | "bezels"> & { finish?: string; bezels?: BezelFolder; bezelName?: string },
  ): Promise<{ bytes: Buffer; ext: string }> {
    const shot = await imageSize(input);
    const size = canvasSize(target, shot);
    const style = options.style ?? target.style;

    if (style === "fill") {
      if (Math.abs(shot.width / shot.height / (size.width / size.height) - 1) > 0.01)
        throw new Error(`A ${shot.width} x ${shot.height} screenshot can't fill ${target.label} (${size.width} x ${size.height}).`);
      const image = sharp(input).rotate().resize(size.width, size.height, { fit: "fill" }).toColourspace("srgb").flatten({ background: "#000" });
      return encode(image, target);
    }

    const { data, width, height, area } = this.canvas(size, options, shot.width > shot.height);
    const render = {
      landscape,
      style,
      shadow: options.shadow ?? true,
      padding: 0,
      ...(options.finish !== undefined && { finish: options.finish }),
      ...(style === "frameless" && options.radius !== undefined && { radius: options.radius }),
    };
    let framed: Buffer;
    let box: { width: number; height: number };
    let flat: { width: number; height: number };
    let inset: { x: number; y: number };
    if (options.bezels && style === "device") {
      const bezel = await options.bezels.match(shot, options.bezelName, options.finish);
      framed = await compositeBezel(input, bezel, { shadow: options.shadow ?? true });
      box = await imageSize(framed);
      flat = bezel.turned ? { width: bezel.bezel.height, height: bezel.bezel.width } : bezel.bezel;
      inset = { x: (box.width - flat.width) / 2, y: (box.height - flat.height) / 2 };
    } else {
      framed = await this.compositor.composite(input, device, render);
      const whole = layout(device, render);
      // Fit the device itself. Its shadow may run past the area, and off the canvas.
      const bare = layout(device, { ...render, shadow: false });
      box = whole;
      flat = bare;
      inset = { x: whole.screen.x - bare.screen.x, y: whole.screen.y - bare.screen.y };
    }
    const scale = Math.min(area.width / flat.width, area.height / flat.height);
    const left = Math.round(area.x + (area.width - flat.width * scale) / 2 - inset.x * scale);
    const top = Math.round(area.y + (area.height - flat.height * scale) / 2 - inset.y * scale);
    const w = Math.round(box.width * scale);
    const h = Math.round(box.height * scale);
    const crop = { left: Math.max(0, -left), top: Math.max(0, -top) };
    const visible = {
      width: Math.min(w - crop.left, width - Math.max(0, left)),
      height: Math.min(h - crop.top, height - Math.max(0, top)),
    };
    const scaled = await sharp(framed).resize(w, h, { fit: "fill" }).png({ compressionLevel: 0 }).toBuffer();
    const placed = await sharp(scaled).extract({ ...crop, ...visible }).png({ compressionLevel: 0 }).toBuffer();
    const image = sharp(data, { raw: { width, height, channels: 4, premultiplied: true } }).composite([
      { input: placed, left: Math.max(0, left), top: Math.max(0, top) },
    ]);
    // Composite before dropping alpha, which sharp would otherwise do first.
    const done = await image.raw().toBuffer();
    return encode(sharp(done, { raw: { width, height, channels: 4 } }), target);
  }
}

/** Frame a screenshot or a folder of them for every chosen store size. */
export async function exportStore(options: StoreOptions): Promise<StoreResult> {
  const { input, out, store, device: name, devices, finish: choice, locale = "", titles, bezels: dir, ...rest } = options;
  const bezels = dir ? new BezelFolder(dir) : undefined;
  await bezels?.load();
  const { targets, stores, named } = selectTargets(store);
  const notes = new Set<string>();
  const errors: StoreResult["errors"] = [];
  const files: StoreFile[] = [];
  const renderer = new StoreRenderer();
  const jobs = await planJobs(input, out);
  const generic = {
    ...(options.radius !== undefined && { radius: options.radius }),
    ...(options.cutout !== undefined && { cutout: options.cutout }),
    ...(options.url !== undefined && { url: options.url }),
  };

  const shots = await Promise.all(
    jobs.map(async (job) => {
      try {
        const size = await imageSize(job.input);
        const found = name && !bezels ? fitDevice(name, size.width, size.height, generic) : detectDevice(size.width, size.height, { ...generic, ...(devices && { prefer: devices }) });
        return { job, size, found };
      } catch (e) {
        errors.push({ input: job.input, error: e instanceof Error ? e : new Error(String(e)) });
        return undefined;
      }
    }),
  );

  interface Task { job: (typeof jobs)[number]; target: StoreTarget; device: Device; landscape: boolean; options: typeof rest & { finish?: string; bezels?: BezelFolder; bezelName?: string } }
  const tasks: Task[] = [];
  const perFolder = new Map<string, number>();
  for (const target of targets) {
    let taken = 0;
    let other: string | undefined;
    for (const shot of shots) {
      if (!shot) continue;
      const { job, size, found } = shot;
      const mine = describe(found.device);
      const foreign = mine.platform !== "any" && !target.platforms.includes(mine.platform);
      const asked = named.has(target.id) || stores.has(target.store);
      const bare =
        named.has(target.id) && target.style === "fill" && !options.style &&
        target.sizes.some((s) => Math.abs(s.width / s.height / (size.width / size.height) - 1) <= 0.01);
      if (!bare && !suits(target, found.device, asked)) {
        if (target.forms.includes(mine.form)) other = mine.platform;
        continue;
      }
      const folder = path.join(target.folder, locale, path.dirname(path.relative(out, job.output)));
      const count = (perFolder.get(folder) ?? 0) + 1;
      if (target.maxCount === 1 && count > 1) continue;
      perFolder.set(folder, count);
      taken++;

      let { device, landscape } = found;
      const base = path.basename(job.input);
      const line = titles?.[base] ?? titles?.[path.parse(base).name];
      const shared = typeof rest.title === "string" ? { text: rest.title } : rest.title;
      const finish = finishFor(device, choice);
      let own: Task["options"] = {
        ...rest,
        ...(line !== undefined && { title: { ...shared, text: line } }),
        ...(finish !== undefined && { finish }),
        ...(bezels && { bezels, ...(name && { bezelName: name }) }),
      };
      if (foreign && !name && !bezels && (options.style ?? target.style) === "device" && mine.form !== "watch") {
        const id = (mine.form.startsWith("foldable") ? "generic-tablet" : `generic-${mine.form}`) as GenericId;
        device = genericDevice(id, size.width, size.height, generic);
        landscape = genericTurns(id) && size.width > size.height;
        const { finish: _f, ...plain } = own;
        own = plain;
        notes.add(`${target.label}: ${found.device.displayName} screenshots got a ${device.displayName.toLowerCase()} frame. Choose another with --device.`);
      }
      tasks.push({ job, target, device, landscape, options: own });
    }
    const style = options.style ?? target.style;
    if (taken) {
      const titled = Boolean((typeof options.title === "string" ? options.title : options.title?.text) || titles);
      if (titled && style === "fill") notes.add(`${target.label}: uses the bare screenshot, so the title is left out.`);
      else if (titled && target.warnings?.title) notes.add(`${target.label}: ${target.warnings.title}`);
      if (style === "device" && target.warnings?.device) notes.add(`${target.label}: ${target.warnings.device}`);
    } else if (named.has(target.id)) errors.push({ input, target, error: new Error(`No screenshot suits ${target.label}.`) });
    else if (other)
      notes.add(`Skipped ${target.folder}: the screenshots are from ${other === "apple" ? "Apple" : "Android"} devices. Add --store ${target.store} to make it anyway.`);
  }
  for (const [folder, count] of perFolder) {
    const target = targets.find((t) => folder === t.folder || folder.startsWith(t.folder + path.sep))!;
    if (count > target.maxCount) notes.add(`${folder} has ${count} images. ${target.label} takes ${target.maxCount}.`);
  }
  if (tasks.length === 0 && errors.length === 0) throw new Error("None of these screenshots suit the chosen store targets.");

  await pool(tasks, async ({ job, target, device, landscape, options: own }) => {
    try {
      const { bytes, ext } = await renderer.render(job.input, target, device, landscape, own);
      await validateStoreImage(bytes, target);
      const relative = path.relative(out, job.output).replace(/\.png$/i, `.${ext}`);
      const output = path.join(out, target.folder, locale, relative);
      await mkdir(path.dirname(output), { recursive: true });
      await writeFile(output, bytes);
      files.push({ input: job.input, output, target, device });
    } catch (e) {
      errors.push({ input: job.input, target, error: e instanceof Error ? e : new Error(String(e)) });
    }
  });
  files.sort((a, b) => a.output.localeCompare(b.output));
  return { files, errors, notes: [...notes] };
}
