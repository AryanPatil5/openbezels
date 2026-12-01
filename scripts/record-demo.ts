/** Record docs/demo.gif from the live site, with the project's own sample screenshot. */
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { sampleScreen } from "../site/src/lib/sample.js";
import { FONTS } from "../src/node/fonts.js";

const site = process.argv[2] ?? "https://aryanpatil5.github.io/openbezels/";
const raw = new Resvg(sampleScreen(1206, 2622), { font: FONTS }).render().asPng().toString("base64");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto(site);
await page.waitForFunction(() => Object.keys(document.querySelector(".stage")!).some((k) => k.startsWith("__react")));
await page.evaluate(() => document.fonts.ready);

const frames: Buffer[] = [];
const delay: number[] = [];
const snap = async (ms: number) => {
  frames.push(await sharp(await page.screenshot()).resize(880).png().toBuffer());
  delay.push(ms);
};
const card = (x: number, y: number) =>
  page.evaluate(([src, left, top]) => {
    let el = document.querySelector<HTMLImageElement>("#demo-card");
    if (!el) {
      el = document.createElement("img");
      el.id = "demo-card";
      el.src = `data:image/png;base64,${src}`;
      el.style.cssText = "position:fixed;width:110px;z-index:9;rotate:-5deg;outline:3px solid #f6e3da";
      document.body.append(el);
    }
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  }, [raw, x, y] as const);

await snap(700);
const event = (type: string) =>
  page.evaluate(([name, data]) => {
    const t = new DataTransfer();
    t.items.add(new File([Uint8Array.from(atob(data!), (c) => c.charCodeAt(0))], "home.png", { type: "image/png" }));
    document.querySelector(".stage")!.dispatchEvent(new DragEvent(name!, { bubbles: true, cancelable: true, dataTransfer: t }));
  }, [type, raw]);
for (let i = 0; i <= 8; i++) {
  await card(1150 - i * 98, 520 - i * 26);
  if (i === 5) await event("dragenter");
  await snap(i === 8 ? 260 : 70);
}
await page.evaluate(() => document.querySelector("#demo-card")!.remove());
await event("drop");
await page.waitForTimeout(700);
await snap(900);
for (let i = 0; i < 6; i++) {
  await page.getByRole("button", { name: "Next frame" }).click();
  await page.waitForTimeout(120);
  await snap(90);
  await page.waitForTimeout(500);
  await snap(520);
}
await page.getByTestId("device").selectOption("iphone-18-pro");
await page.getByTestId("finish").selectOption("burgundy");
await page.getByLabel("Sun", { exact: true }).check({ force: true });
await page.waitForTimeout(800);
await snap(700);
const title = page.getByLabel("Headline for store images");
for (const part of ["Know the ", "Know the tide ", "Know the tide before ", "Know the tide before you go"]) {
  await title.fill(part);
  await snap(140);
}
const [file] = await Promise.all([page.waitForEvent("download"), page.getByTestId("stores").click()]);
await file.path();
await page.waitForTimeout(400);
await snap(1400);

// What the zip holds, drawn by the same library.
const { exportStore } = await import("../src/node/store.js");
const { mkdtempSync } = await import("node:fs");
const { tmpdir } = await import("node:os");
const dir = mkdtempSync(`${tmpdir()}/openbezels-demo-`);
writeFileSync(`${dir}/home.png`, Buffer.from(raw, "base64"));
const { files } = await exportStore({ input: `${dir}/home.png`, out: `${dir}/out`, store: "all", finish: "burgundy", background: "#ffc857", title: "Know the tide before you go" });
const height = 440;
const pictures = await Promise.all(files.map((f) => sharp(f.output).resize({ height }).png().toBuffer()));
const widths = await Promise.all(pictures.map(async (p) => (await sharp(p).metadata()).width!));
let left = Math.round((880 - widths.reduce((a, b) => a + b, 0) - 40 * (widths.length - 1)) / 2);
frames.push(
  await sharp({ create: { width: 880, height: 550, channels: 3, background: "#351a2b" } })
    .composite(pictures.map((input, i) => ({ input, top: 55, left: (left += i ? widths[i - 1]! + 40 : 0) })))
    .png().toBuffer(),
);
delay.push(2200);
await browser.close();
await sharp(await Promise.all(frames.map((f) => sharp(f).removeAlpha().toBuffer())), { join: { animated: true } })
  .gif({ delay, loop: 0, colours: 128, dither: 0.4, effort: 8, interFrameMaxError: 6 })
  .toFile("docs/demo.gif");
console.log(`docs/demo.gif: ${frames.length} frames, ${delay.reduce((a, b) => a + b, 0) / 1000} s`);
