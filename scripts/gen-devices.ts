/** Bundle specs/devices into src/generated so nothing reads files or runs zod at run time. */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { parseDevice } from "../src/schema.js";

const devices = readdirSync("specs/devices")
  .filter((f) => f.endsWith(".json"))
  .sort()
  .map((f) => {
    const { $schema: _, ...device } = parseDevice(JSON.parse(readFileSync(`specs/devices/${f}`, "utf8")), f);
    if (`${device.id}.json` !== f) throw new Error(`${f} should be named ${device.id}.json`);
    return device;
  });

const names = new Map<string, string>();
for (const d of devices)
  for (const name of [d.id, ...d.aliases]) {
    const taken = names.get(name);
    if (taken) throw new Error(`"${name}" names both ${taken} and ${d.id}`);
    names.set(name, d.id);
  }

export const source =
  `// Generated from specs/devices by "pnpm gen". Do not edit.\n` +
  `import type { Device } from "../schema.js";\n\n` +
  `export const DEVICES: readonly Device[] = ${JSON.stringify(devices, null, 2)};\n`;

if (!process.argv.includes("--check")) {
  mkdirSync("src/generated", { recursive: true });
  writeFileSync("src/generated/devices.ts", source);
  console.log(`${devices.length} device${devices.length === 1 ? "" : "s"}`);
} else if (readFileSync("src/generated/devices.ts", "utf8") !== source) {
  console.error('src/generated/devices.ts is out of date. Run "pnpm gen".');
  process.exit(1);
}
