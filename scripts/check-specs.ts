/** Fails when a spec is unsourced or out of shape, or when vendor file types turn up. */
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { parseDevice } from "../src/schema.js";
import { parseTarget } from "../src/store/schema.js";

const problems: string[] = [];
for (const [dir, parse] of [["specs/devices", parseDevice], ["specs/stores", parseTarget]] as const)
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
    const path = `${dir}/${file}`;
    try {
      const spec = parse(JSON.parse(readFileSync(path, "utf8")), path);
      if (spec.sources.length === 0) problems.push(`${path} has no sources.`);
      for (const s of spec.sources) if (!s.startsWith("https://")) problems.push(`${path}: ${s} isn't an https link.`);
      if (new Date(spec.checkedAt) > new Date(Date.now() + 86_400_000)) problems.push(`${path}: checkedAt is in the future.`);
    } catch (e) {
      problems.push((e as Error).message);
    }
  }
const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard"], { encoding: "utf8" }).split("\n");
for (const f of files) {
  if (/\.(psd|sketch|fig|ai|xd|bezel)$/i.test(f)) problems.push(`${f}: design files don't belong here. Frames are drawn from specs.`);
  if (/\.(png|jpe?g|webp|gif|pdf)$/i.test(f) && !f.startsWith("e2e/snapshots/") && f !== "docs/demo.gif")
    problems.push(`${f}: pictures don't belong here. Frames are drawn from specs.`);
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("Every spec is valid and sourced.");
