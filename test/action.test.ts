import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";

const run = (env: Record<string, string>) => {
  const dir = mkdtempSync(path.join(tmpdir(), "openbezels-action-"));
  const stub = path.join(dir, "cli.cjs");
  writeFileSync(stub, `require("fs").writeFileSync(${JSON.stringify(path.join(dir, "args.json"))}, JSON.stringify(process.argv.slice(2)))`);
  const output = path.join(dir, "out.txt");
  const result = spawnSync("bash", ["action/run.sh"], {
    env: { PATH: process.env["PATH"]!, OB_LOCAL: stub, OB_OUTPUT: "framed", OB_SCREENSHOTS: "shots", GITHUB_OUTPUT: output, ...env },
    encoding: "utf8",
  });
  const args = path.join(dir, "args.json");
  return { ...result, dir, args: existsSync(args) ? (JSON.parse(readFileSync(args, "utf8")) as string[]) : [], output: existsSync(output) ? readFileSync(output, "utf8") : "" };
};

it("passes every input on, and leaves out what isn't set", () => {
  expect(run({}).args).toEqual(["frame", "--out=framed", "--", "shots"]);
  expect(run({ OB_DEVICE: "iphone-air", OB_STORES: "all", OB_TITLE: "Plan your week", OB_SHADOW: "false" }).args).toEqual([
    "frame", "--out=framed", "--device=iphone-air", "--store=all", "--title=Plan your week", "--no-shadow", "--", "shots",
  ]);
  expect(run({}).output).toBe("output=framed\n");
});

it("never runs an input as code", () => {
  const { dir, args } = run({ OB_TITLE: '"; touch pwned; $(touch pwned) `touch pwned`', OB_SCREENSHOTS: "-x; touch pwned" });
  expect(args).toContain('--title="; touch pwned; $(touch pwned) `touch pwned`');
  expect(args.at(-1)).toBe("-x; touch pwned");
  expect(existsSync(path.join(dir, "pwned")) || existsSync("pwned")).toBe(false);
});

it("can't add a second output", () => expect(run({ OB_OUTPUT: "a\nother=b" }).output.trim().split("\n")).toHaveLength(1));
it("rejects a bad shadow", () => expect(run({ OB_SHADOW: "maybe" }).status).toBe(1));

it("action.yml never puts an input into a script", () => {
  const yml = readFileSync("action.yml", "utf8");
  for (const line of yml.split("\n").filter((l) => /^\s+run:/.test(l))) expect(line).not.toContain("${{");
});

it("the skill only names targets and commands that exist", () => {
  const text = readFileSync("skills/openbezels/SKILL.md", "utf8");
  expect(text).toMatch(/^---\nname: openbezels\ndescription: .{40,1024}\n---\n/);
  const help = readFileSync("src/cli.ts", "utf8");
  for (const [, flag] of text.matchAll(/--([a-z]+)/g)) expect(help, `--${flag}`).toContain(`--${flag}`);
});
