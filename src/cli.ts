#!/usr/bin/env node
import { Command, InvalidArgumentError, Option } from "commander";
import { detectDevice, fitDevice, getDevice, listDevices } from "./detect.js";
import { GENERIC_IDS, genericDevice, isGenericId } from "./generic.js";
import { parseBackground } from "./render/background.js";
import { getFinish } from "./render/svg.js";
import type { Cutout } from "./schema.js";
import { exportStore, type StoreResult } from "./node/store.js";
import { existsSync } from "node:fs";
import path from "node:path";
import { listStoreTargets } from "./store/targets.js";
import { CONFIG_FILE, loadConfig, runConfig } from "./node/config.js";
import { exportFrameit, exportMasks } from "./node/export.js";
import { planJobs, runJobs, type Outcome } from "./node/batch.js";
import { imageSize } from "./node/raster.js";
import { frameVideo } from "./node/video.js";
import { VERSION } from "./version.js";

const nonNegative = (text: string) => {
  const n = Number(text);
  if (text.trim() === "" || !Number.isFinite(n) || n < 0) throw new InvalidArgumentError("Expected a number of pixels, 0 or more.");
  return n;
};

function table(rows: string[][]): string {
  const widths = rows[0]!.map((_, c) => Math.max(...rows.map((r) => r[c]!.length)));
  return rows.map((r) => r.map((cell, c) => cell.padEnd(widths[c]!)).join("  ").trimEnd()).join("\n");
}

/** What was picked for each screenshot size, said once per size. */
function detectionNotes(outcomes: Outcome[], chosen: boolean): string[] {
  if (chosen && !outcomes.some((o) => o.bezel)) return [];
  const notes = new Map<string, string>();
  for (const { detection, shot, bezel } of outcomes) {
    if (!detection) continue;
    if (bezel) {
      const also = bezel.others.length ? ` ${bezel.others.length} more fit. Narrow with --finish or --device.` : "";
      notes.set(`${shot.width} x ${shot.height}`, `${shot.width} x ${shot.height} went into ${path.basename(bezel.bezel.file)}.${also}`);
      continue;
    }
    const { device, match, candidates } = detection;
    const size = `${shot.width} x ${shot.height}`;
    if (match === "generic") notes.set(size, `${size} matches no known device. Used ${device.id}.`);
    else if (candidates.length > 1)
      notes.set(
        size,
        `${size} matches ${candidates.map((d) => d.id).join(", ")}. Used the newest, ${device.id}. Pick another with --device.`,
      );
    else notes.set(size, `${size} matches ${device.displayName}.`);
  }
  return [...notes.values()];
}

interface FrameFlags {
  device?: string;
  finish?: string;
  out?: string;
  background?: string;
  padding?: number;
  shadow?: boolean;
  style?: "device" | "frameless";
  url?: string;
  bezels?: string;
  store?: string;
  title?: string;
  titleFont?: string;
  titleColor?: string;
  titleSize?: number;
  landscape?: boolean;
  radius?: number;
  cutout?: Cutout["type"];
  json?: boolean;
}

interface VideoFlags {
  device?: string;
  finish?: string;
  out?: string;
  background?: string;
  padding?: number;
  shadow?: boolean;
  style?: "device" | "frameless";
  url?: string;
  landscape?: boolean;
  radius?: number;
  cutout?: Cutout["type"];
  json?: boolean;
}

/** `outcomes` as plain data, for `--json` or the `detect` command. */
function outcomeJson(o: Outcome) {
  return {
    input: o.input,
    ...(o.error ?
      { error: o.error.message }
    : {
        output: o.output,
        device: o.detection.device.id,
        displayName: o.detection.device.displayName,
        match: o.detection.match,
        landscape: o.detection.landscape,
        candidates: o.detection.candidates.map((d) => d.id),
        shot: o.shot,
      }),
  };
}

function reportFrames(outcomes: Outcome[], chosen: boolean, started: number, json?: boolean): void {
  if (json) {
    console.log(JSON.stringify(outcomes.map(outcomeJson), null, 2));
    if (outcomes.some((o) => o.error)) process.exitCode = 1;
    return;
  }
  const seconds = ((performance.now() - started) / 1000).toFixed(1);
  for (const note of detectionNotes(outcomes, chosen)) console.log(note);
  const failed = outcomes.filter((o) => o.error);
  for (const o of failed) console.error(`${o.input}: ${o.error!.message}`);
  const done = outcomes.length - failed.length;
  const only = done === 1 && outcomes.length === 1 ? ` → ${outcomes[0]!.output}` : "";
  const tail = failed.length ? ` ${failed.length} failed.` : "";
  if (done) console.log(`Framed ${done} screenshot${done === 1 ? "" : "s"}${only} in ${seconds}s.${tail}`);
  if (failed.length) process.exitCode = 1;
}

async function runStore(input: string, flags: FrameFlags, started: number): Promise<void> {
  const { out = "store", store, title, titleFont, titleColor, titleSize, landscape: _l, json: _j, ...rest } = flags;
  const result = await exportStore({
    ...rest,
    input,
    out,
    store: store!,
    ...(title !== undefined && {
      title: {
        text: title.replaceAll("\\n", "\n"),
        ...(titleFont !== undefined && { font: titleFont }),
        ...(titleColor !== undefined && { color: titleColor }),
        ...(titleSize !== undefined && { size: titleSize }),
      },
    }),
  });
  reportStore(result, out, started);
}

function reportStore({ files, errors, notes }: StoreResult, out: string, started: number): void {
  for (const note of notes) console.log(note);
  const folders = new Map<string, { count: number }>();
  for (const f of files) {
    const entry = folders.get(f.target.folder) ?? { count: 0 };
    entry.count++;
    folders.set(f.target.folder, entry);
  }
  for (const [folder, { count }] of folders) console.log(`  ${out}/${folder}: ${count}`);
  for (const e of errors) console.error(`${e.input}${e.target ? ` → ${e.target.folder}` : ""}: ${e.error.message}`);
  const seconds = ((performance.now() - started) / 1000).toFixed(1);
  const shots = new Set(files.map((f) => f.input)).size;
  const tail = errors.length ? ` ${errors.length} failed.` : "";
  if (files.length)
    console.log(`Framed ${shots} screenshot${shots === 1 ? "" : "s"} → ${folders.size} store size${folders.size === 1 ? "" : "s"} in ${seconds}s.${tail}`);
  if (errors.length) process.exitCode = 1;
}

const program = new Command("openbezels")
  .description("Device frames drawn in code. Frames screenshots in phones, tablets and computers.")
  .version(VERSION)
  .showHelpAfterError("Run with --help to see the options.")
  .option("-c, --config <file>", `run a config file (default: ${CONFIG_FILE} in this folder)`)
  .argument("[unknown...]")
  .usage("[options] [command]")
  .action(async (unknown: string[], flags: { config?: string }) => {
    if (unknown.length)
      throw new Error(
        existsSync(unknown[0]!)
          ? `To frame it, run: openbezels frame ${unknown.join(" ")}`
          : `Unknown command "${unknown[0]}". Run with --help to see them all.`,
      );
    const file = path.resolve(flags.config ?? CONFIG_FILE);
    if (!flags.config && !existsSync(file)) {
      console.log(`${program.helpInformation()}\nNo ${CONFIG_FILE} here. Start with: openbezels frame <screenshot or folder>`);
      return;
    }
    const started = performance.now();
    const config = await loadConfig(file);
    const { out, frames, store } = await runConfig(config, path.dirname(file));
    if (store) reportStore(store, path.relative(process.cwd(), out) || ".", started);
    else reportFrames(frames, config.device !== undefined, started);
  });

program
  .command("frame")
  .description("frame a screenshot, or every screenshot in a folder")
  .argument("<input>", "PNG, JPEG or WebP image, or a folder of them")
  .option("-d, --device <id>", "device to use (default: detected from the image size)")
  .option("-f, --finish <id>", "device finish (default: the device's first)")
  .option("-o, --out <path>", "output file or folder")
  .option("-b, --background <value>", 'hex color, "#hex,#hex" gradient, gradient or transparent')
  .option("-p, --padding <px>", "space around the device", nonNegative)
  .addOption(
    new Option("-s, --style <style>", "draw the device, or only its rounded screen").choices(["device", "frameless"]),
  )
  .option("--shadow", "add a soft drop shadow (frameless has one already)")
  .option("--no-shadow", "leave the shadow out")
  .option("--landscape", "require landscape screenshots")
  .option("--radius <px>", "corner radius of a generic or frameless screen", nonNegative)
  .addOption(
    new Option("--cutout <type>", "cutout of a generic frame").choices(["none", "island", "punch-hole", "notch"]),
  )
  .option("--bezels <dir>", "use your own bezel PNGs from this folder (--device and --finish match file names)")
  .option("--store <targets>", "make upload-ready store images: all, appstore, play, or target ids")
  .option("--title <text>", "headline above the device on store images")
  .option("--title-font <font>", "font file or installed family (default: Inter)")
  .option("--title-color <hex>", "headline color (default: whichever reads best)")
  .option("--title-size <px>", "largest headline size", nonNegative)
  .option("--url <text>", "text in the address field of generic-browser")
  .option("--json", "print a JSON summary instead of text (frame only, not --store)")
  .action(async (input: string, flags: FrameFlags) => {
    const { out, landscape, json, ...rest } = flags;
    const name = flags.device;
    // Fail on a bad flag once, not once per screenshot.
    parseBackground(flags.background);
    const device = name && !flags.bezels && !isGenericId(name) ? getDevice(name) : undefined;
    if (name && !flags.bezels && !isGenericId(name) && !device)
      throw new Error(`Unknown device "${name}". Run "openbezels list" to see them all.`);
    if (device) getFinish(device, flags.finish);

    const started = performance.now();
    if (flags.store !== undefined) return runStore(input, flags, started);
    for (const flag of ["title", "titleFont", "titleColor", "titleSize"] as const)
      if (flags[flag] !== undefined) throw new Error("Titles are for store images. Add --store, such as --store all.");
    const jobs = await planJobs(input, out);
    const outcomes = await runJobs(jobs, { ...rest, ...(landscape && { landscape: true }) });
    reportFrames(outcomes, name !== undefined, started, json);
  });

program
  .command("video")
  .description("frame a screen recording (mp4, mov, webm, ...). Needs ffmpeg on the PATH")
  .argument("<input>", "video file")
  .option("-d, --device <id>", "device to use (default: detected from the video size)")
  .option("-f, --finish <id>", "device finish (default: the device's first)")
  .option("-o, --out <path>", "output video file (default: <input>_framed.mp4)")
  .option("-b, --background <value>", 'hex color, "#hex,#hex" gradient, or gradient')
  .option("-p, --padding <px>", "space around the device", nonNegative)
  .addOption(
    new Option("-s, --style <style>", "draw the device, or only its rounded screen").choices(["device", "frameless"]),
  )
  .option("--shadow", "add a soft drop shadow (frameless has one already)")
  .option("--no-shadow", "leave the shadow out")
  .option("--landscape", "require a landscape recording")
  .option("--radius <px>", "corner radius of a generic or frameless screen", nonNegative)
  .addOption(
    new Option("--cutout <type>", "cutout of a generic frame").choices(["none", "island", "punch-hole", "notch"]),
  )
  .option("--url <text>", "text in the address field of generic-browser")
  .option("--json", "print a JSON summary instead of text")
  .action(async (input: string, flags: VideoFlags) => {
    const { out, landscape, json, device: name, background, ...rest } = flags;
    parseBackground(background);
    const device = name && !isGenericId(name) ? getDevice(name) : undefined;
    if (name && !isGenericId(name) && !device) throw new Error(`Unknown device "${name}". Run "openbezels list" to see them all.`);
    if (device) getFinish(device, flags.finish);

    const { dir, name: base } = path.parse(input);
    const output = out ?? path.join(dir, `${base}_framed.mp4`);
    const { output: file, detection, info } = await frameVideo(input, output, {
      ...rest,
      ...(name !== undefined && { device: name }),
      ...(background !== undefined && { background }),
      ...(landscape && { landscape: true }),
    });
    if (json) {
      console.log(JSON.stringify({ input, output: file, device: detection.device.id, match: detection.match, ...info }, null, 2));
      return;
    }
    const size = `${info.width} x ${info.height}`;
    const match = detection.match === "generic" ? `matches no known device. Used ${detection.device.id}.` : `matches ${detection.device.displayName}.`;
    console.log(`${size} ${match}`);
    console.log(`Wrote ${file}${info.duration ? ` (${info.duration.toFixed(1)}s)` : ""}.`);
  });

program
  .command("detect")
  .description("say which device a screenshot (or folder of them) matches, without framing it")
  .argument("<input>", "PNG, JPEG or WebP image, or a folder of them")
  .option("-d, --device <id>", "check it fits this device instead of auto-detecting")
  .option("--json", "print as JSON")
  .action(async (input: string, flags: { device?: string; json?: boolean }) => {
    const jobs = await planJobs(input);
    const rows = await Promise.all(
      jobs.map(async ({ input: file }) => {
        try {
          const shot = await imageSize(file);
          const detection = flags.device ? fitDevice(flags.device, shot.width, shot.height) : detectDevice(shot.width, shot.height);
          return {
            input: file,
            shot,
            device: detection.device.id,
            displayName: detection.device.displayName,
            match: detection.match,
            landscape: detection.landscape,
            candidates: detection.candidates.map((d) => d.id),
          };
        } catch (e) {
          return { input: file, error: e instanceof Error ? e.message : String(e) };
        }
      }),
    );
    if (flags.json) {
      console.log(JSON.stringify(rows, null, 2));
    } else {
      for (const row of rows) {
        const prefix = jobs.length > 1 ? `${row.input}: ` : "";
        if ("error" in row) console.error(`${prefix}${row.error}`);
        else {
          const size = `${row.shot.width} x ${row.shot.height}`;
          const also = row.candidates.length > 1 ? ` Also fits ${row.candidates.slice(1).join(", ")}.` : "";
          const label = row.match === "generic" ? `matches no known device. Closest generic: ${row.device}.` : `matches ${row.displayName}.${also}`;
          console.log(`${prefix}${size} ${label}`);
        }
      }
    }
    if (rows.some((r) => "error" in r)) process.exitCode = 1;
  });

program
  .command("list")
  .description("list devices, resolutions and finishes")
  .option("--json", "print as JSON")
  .action((flags: { json?: boolean }) => {
    const devices = listDevices();
    if (flags.json) return console.log(JSON.stringify(devices, null, 2));
    const rows = devices.map((d) => [
      d.id,
      d.displayName,
      `${d.screen.width} x ${d.screen.height}`,
      d.verified ? "yes" : "partly",
      d.finishes.map((f) => f.id).join(", "),
    ]);
    const generics = GENERIC_IDS.map((id) => {
      const d = genericDevice(id, 1000, 1000);
      return [id, d.displayName, "any", "-", d.finishes.map((f) => f.id).join(", ")];
    });
    console.log(table([["DEVICE", "NAME", "SCREEN", "VERIFIED", "FINISHES"], ...rows, ...generics]));
    if (devices.some((d) => !d.verified))
      console.log(`\n"partly" means some measurements are not published. Each spec lists which.`);
  });

program
  .command("export")
  .description("write frames for fastlane frameit, or screen masks as JSON")
  .option("--frameit <dir>", "PNG frames, masks and offsets.json for frameit")
  .option("--masks <dir>", "one JSON file per device with its screen rectangle and corners")
  .option("-d, --device <ids>", "only these devices, separated by commas")
  .option("--force", "replace frames already in the frameit folder")
  .action(async (flags: { frameit?: string; masks?: string; device?: string; force?: boolean }) => {
    if (!flags.frameit && !flags.masks) throw new Error("Say what to export: --frameit <dir> or --masks <dir>.");
    const only = flags.device && { devices: flags.device.split(",").map((d) => d.trim()) };
    if (flags.frameit) {
      const { files, devices } = await exportFrameit(flags.frameit, { ...only, ...(flags.force && { force: true }) });
      console.log(`Wrote ${files.length} files to ${flags.frameit} for ${devices.join(", ")}.`);
    }
    if (flags.masks) {
      const files = await exportMasks(flags.masks, only || {});
      console.log(`Wrote ${files.length} mask${files.length === 1 ? "" : "s"} to ${flags.masks}.`);
    }
  });

program
  .command("stores")
  .description("list store targets and their sizes")
  .option("--json", "print as JSON")
  .action((flags: { json?: boolean }) => {
    const targets = listStoreTargets();
    if (flags.json) return console.log(JSON.stringify(targets, null, 2));
    const rows = targets.map((t) => [
      t.id,
      t.label,
      t.level,
      t.sizes.map((s) => `${s.width}x${s.height}`).join(", ").replace(/^(.{70}[^,]*),.*$/, "$1, …"),
    ]);
    console.log(table([["TARGET", "STORE NAME", "NEEDED", "SIZES"], ...rows]));
    console.log(`\nThe first size of each orientation is exported. "all" makes every required and recommended one.`);
  });

program.parseAsync().catch((e: unknown) => {
  console.error(`Error: ${e instanceof Error ? e.message : String(e)}`);
  process.exitCode = 1;
});
