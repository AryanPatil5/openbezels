/** Fill the generated tables in README.md. */
import { readFileSync, writeFileSync } from "node:fs";
import { GENERIC_IDS, genericDevice, listDevices, listStoreTargets } from "../src/core.js";

const table = (head: string[], rows: string[][]) =>
  [head, head.map(() => "---"), ...rows].map((r) => `| ${r.join(" | ")} |`).join("\n");

const devices = table(
  ["Device", "Id", "Screenshot", "Finishes", "Verified"],
  [
    ...listDevices()
      .sort((a, b) => b.year - a.year || a.displayName.localeCompare(b.displayName))
      .map((d) => [
        `[${d.displayName}](https://aryanpatil5.github.io/openbezels/${d.id}/)`,
        `\`${d.id}\``,
        [d.screen, ...(d.screenshotSizes ?? [])].map((s) => `${s.width} × ${s.height}`).join("<br>"),
        d.finishes.map((f) => f.label).join(", "),
        d.verified ? "Yes" : `[Partly](specs/devices/${d.id}.json)`,
      ]),
    ...GENERIC_IDS.map((id) => {
      const d = genericDevice(id, 1000, 1000);
      return [d.displayName, `\`${id}\``, "Any", d.finishes.map((f) => f.label).join(", "), "Own design"];
    }),
  ],
);
const stores = table(
  ["Store", "Target", "Id", "Needed", "Accepted sizes"],
  listStoreTargets().map((t) => [
    t.store === "play" ? "Google Play" : "App Store",
    t.label.replace('"', "″"),
    `\`${t.id}\``,
    t.level,
    t.sizes.map((s) => `${s.width} × ${s.height}`).join(", ") + (t.chosenSize ? " (our pick from a range)" : ""),
  ]),
);

const before = readFileSync("README.md", "utf8");
let after = before;
for (const [name, body] of [["devices", devices], ["stores", stores]] as const) {
  const block = new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(<!-- ${name}:end -->)`);
  if (!block.test(after)) throw new Error(`README.md has no ${name} block.`);
  after = after.replace(block, (_, start: string, end: string) => `${start}\n\n${body}\n\n${end}`);
}
if (process.argv.includes("--check")) {
  if (after !== before) {
    console.error('README.md tables are out of date. Run "pnpm gen".');
    process.exit(1);
  }
} else writeFileSync("README.md", after);
