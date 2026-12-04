import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { describe, expect, it } from "vitest";
import { sampleScreen } from "../scripts/sample-screen.js";

const run = (args: string[], cwd?: string) =>
  execFileSync(process.execPath, ["--import", "tsx/esm", path.resolve("src/cli.ts"), ...args], { encoding: "utf8", cwd });

const runOk = (args: string[], cwd?: string) => {
  try {
    return { stdout: run(args, cwd), status: 0 };
  } catch (e) {
    const err = e as { stdout: string; stderr: string; status: number };
    return { stdout: err.stdout, stderr: err.stderr, status: err.status };
  }
};

const png = (w: number, h: number) => new Resvg(sampleScreen(w, h), { font: { loadSystemFonts: false } }).render().asPng();

function fixture() {
  const dir = mkdtempSync(path.join(tmpdir(), "openbezels-cli-"));
  const iphone = path.join(dir, "iphone.png");
  writeFileSync(iphone, png(1206, 2622));
  return { dir, iphone };
}

describe("detect", () => {
  it("reports the matched device for a single file", () => {
    const { iphone } = fixture();
    const { stdout, status } = runOk(["detect", iphone]);
    expect(status).toBe(0);
    expect(stdout).toMatch(/1206 x 2622 matches iPhone 18 Pro\. Also fits/);
  });

  it("prints JSON with the device id and candidates", () => {
    const { iphone } = fixture();
    const [row] = JSON.parse(run(["detect", iphone, "--json"])) as { device: string; match: string; candidates: string[] }[];
    expect(row).toMatchObject({ device: "iphone-18-pro", match: "exact" });
    expect(row!.candidates).toContain("iphone-17-pro");
  });

  it("fails when --device doesn't fit, without writing anything", () => {
    const { iphone } = fixture();
    const { status, stderr } = runOk(["detect", iphone, "--device", "ipad-pro-13"]);
    expect(status).toBe(1);
    expect(stderr).toMatch(/doesn't fit/);
  });

  it("passes when --device does fit", () => {
    const { iphone } = fixture();
    expect(runOk(["detect", iphone, "--device", "iphone-18-pro"]).status).toBe(0);
  });

  it("walks a folder, one line per file", () => {
    const { dir } = fixture();
    writeFileSync(path.join(dir, "second.png"), png(1280, 2856));
    const { stdout } = runOk(["detect", dir]);
    expect(stdout).toContain("iphone.png: 1206 x 2622 matches");
    expect(stdout).toContain("second.png: 1280 x 2856 matches Pixel 11 Pro");
  });
});

describe("frame --json", () => {
  it("prints a JSON summary and still writes the file", () => {
    const { dir, iphone } = fixture();
    const out = path.join(dir, "out.png");
    const [row] = JSON.parse(run(["frame", iphone, "--out", out, "--json"])) as { output: string; device: string }[];
    expect(row).toMatchObject({ output: out, device: "iphone-18-pro" });
    expect(() => run(["detect", out])).not.toThrow(); // the file exists and is a readable image
  });

  it("reports an error entry instead of throwing, and exits 1", () => {
    const { dir, iphone } = fixture();
    writeFileSync(path.join(dir, "bad.png"), "not actually a png");
    const { stdout, status } = runOk(["frame", dir, "--out", path.join(dir, "framed"), "--json"]);
    const rows = JSON.parse(stdout) as { input: string; error?: string }[];
    expect(status).toBe(1);
    expect(rows.find((r) => r.input === path.join(dir, "bad.png"))?.error).toBeTruthy();
    expect(rows.find((r) => r.input === iphone)?.error).toBeUndefined();
  });
});
