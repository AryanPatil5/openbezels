/** Time the built CLI on 30 screenshots: flat interface shots, and noisy ones that compress badly. */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { cpus, tmpdir } from "node:os";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { sampleScreen } from "./sample-screen.js";

const [W, H, N] = [1206, 2622, 30];
const dir = mkdtempSync(path.join(tmpdir(), "openbezels-bench-"));
const flat = new Resvg(sampleScreen(W, H), { font: { loadSystemFonts: false } }).render().asPng();
const raw = Buffer.alloc(W * H * 3);
for (let i = 0; i < raw.length; i++) raw[i] = 110 + 60 * Math.sin(i / 9000) + Math.random() * 24;
const noisy = await sharp(raw, { raw: { width: W, height: H, channels: 3 } }).png().toBuffer();
for (const [name, png] of [["flat", flat], ["noisy", noisy]] as const) {
  mkdirSync(path.join(dir, name));
  for (let i = 0; i < N; i++) writeFileSync(path.join(dir, name, `${i}.png`), png);
}
const time = (args: string[]) => {
  const runs = [0, 1, 2].map((i) => {
    const start = performance.now();
    execFileSync("node", ["dist/cli.js", "frame", ...args, "--out", path.join(dir, `out-${args.length}-${i}-${Math.random()}`)], { stdio: "ignore" });
    return (performance.now() - start) / 1000;
  });
  return runs.sort((a, b) => a - b)[1]!.toFixed(1);
};
const at = (n: string) => path.join(dir, n);
console.log(`${cpus()[0]!.model}, ${cpus().length} cores, Node ${process.versions.node}. ${N} screenshots at ${W} x ${H}, median of 3 runs.`);
console.log(`Frame, flat interface:         ${time([at("flat")])} s`);
console.log(`Frame, noisy (${(noisy.length / 1e6).toFixed(1)} MB each):     ${time([at("noisy")])} s`);
console.log(`Frame, shadow and gradient:    ${time([at("flat"), "--shadow", "--background", "gradient"])} s`);
console.log(`60 App Store images + title:   ${time([at("flat"), "--store", "appstore", "--title", "Plan your week"])} s`);
rmSync(dir, { recursive: true });
