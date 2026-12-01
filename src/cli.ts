#!/usr/bin/env node
import { Command, InvalidArgumentError, Option } from "commander";
import { getDevice, listDevices } from "./detect.js";
import { GENERIC_IDS, genericDevice, isGenericId } from "./generic.js";
import { parseBackground } from "./render/background.js";
import { getFinish } from "./render/svg.js";
import type { Cutout } from "./schema.js";
import { planJobs, runJobs, type Outcome } from "./node/batch.js";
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
  if (chosen) return [];
  const notes = new Map<string, string>();
  for (const { detection, shot } of outcomes) {
    if (!detection) continue;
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
  landscape?: boolean;
  radius?: number;
  cutout?: Cutout["type"];
}

const program = new Command("openbezels")
  .description("Device frames drawn in code. Frames screenshots in phones, tablets and computers.")
  .version(VERSION)
  .showHelpAfterError("Run with --help to see the options.");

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
  .option("--url <text>", "text in the address field of generic-browser")
  .action(async (input: string, flags: FrameFlags) => {
    const { out, landscape, ...rest } = flags;
    const name = flags.device;
    // Fail on a bad flag once, not once per screenshot.
    parseBackground(flags.background);
    const device = name && !isGenericId(name) ? getDevice(name) : undefined;
    if (name && !isGenericId(name) && !device)
      throw new Error(`Unknown device "${name}". Run "openbezels list" to see them all.`);
    if (device) getFinish(device, flags.finish);

    const started = performance.now();
    const jobs = await planJobs(input, out);
    const outcomes = await runJobs(jobs, { ...rest, ...(landscape && { landscape: true }) });
    const seconds = ((performance.now() - started) / 1000).toFixed(1);

    for (const note of detectionNotes(outcomes, name !== undefined)) console.log(note);
    const failed = outcomes.filter((o) => o.error);
    for (const o of failed) console.error(`${o.input}: ${o.error!.message}`);

    const done = outcomes.length - failed.length;
    const only = done === 1 && outcomes.length === 1 ? ` → ${outcomes[0]!.output}` : "";
    const tail = failed.length ? ` ${failed.length} failed.` : "";
    if (done) console.log(`Framed ${done} screenshot${done === 1 ? "" : "s"}${only} in ${seconds}s.${tail}`);
    if (failed.length) process.exitCode = 1;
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

program.parseAsync().catch((e: unknown) => {
  console.error(`Error: ${e instanceof Error ? e.message : String(e)}`);
  process.exitCode = 1;
});
