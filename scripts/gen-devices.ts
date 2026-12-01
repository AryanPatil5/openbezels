/** Bundle specs into src/generated so nothing reads files or runs zod at run time. */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { parseDevice } from "../src/schema.js";
import { z } from "zod";
import { configSchema } from "../src/node/config.js";
import { parseTarget } from "../src/store/schema.js";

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

const ORDER = { required: 0, recommended: 1, optional: 2 };
const targets = readdirSync("specs/stores")
  .filter((f) => f.endsWith(".json"))
  .sort()
  .map((f) => {
    const target = parseTarget(JSON.parse(readFileSync(`specs/stores/${f}`, "utf8")), f);
    if (`${target.id}.json` !== f) throw new Error(`${f} should be named ${target.id}.json`);
    return target;
  })
  .sort((a, b) => a.store.localeCompare(b.store) || ORDER[a.level] - ORDER[b.level]);

const files: Record<string, string> = {
  "src/generated/devices.ts":
    `// Generated from specs/devices by "pnpm gen". Do not edit.\n` +
    `import type { Device } from "../schema.js";\n\n` +
    `export const DEVICES: readonly Device[] = ${JSON.stringify(devices, null, 2)};\n`,
  "src/generated/stores.ts":
    `// Generated from specs/stores by "pnpm gen". Do not edit.\n` +
    `import type { StoreTarget } from "../store/schema.js";\n\n` +
    `export const STORE_TARGETS: readonly StoreTarget[] = ${JSON.stringify(targets, null, 2)};\n`,
  "schema/config.json": `${JSON.stringify(z.toJSONSchema(configSchema, { io: "input" }), null, 2)}\n`,
};

if (process.argv.includes("--check")) {
  for (const [path, source] of Object.entries(files))
    if (readFileSync(path, "utf8") !== source) {
      console.error(`${path} is out of date. Run "pnpm gen".`);
      process.exitCode = 1;
    }
} else {
  for (const dir of ["src/generated", "schema"]) mkdirSync(dir, { recursive: true });
  for (const [path, source] of Object.entries(files)) writeFileSync(path, source);
  console.log(`${devices.length} devices, ${targets.length} store targets`);
}
