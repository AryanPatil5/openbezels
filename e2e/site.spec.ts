import { readFileSync } from "node:fs";
import { expect, test, type Download, type Page } from "@playwright/test";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { detectDevice } from "../src/core.js";
import { sampleScreen } from "../scripts/sample-screen.js";

const png = (w: number, h: number) => new Resvg(sampleScreen(w, h), { font: { loadSystemFonts: false } }).render().asPng();
const bytes = async (d: Download) => readFileSync(await d.path());

const errors = new WeakMap<Page, string[]>();
test.beforeEach(({ page }) => {
  const list: string[] = [];
  errors.set(page, list);
  page.on("pageerror", (e) => list.push(e.message));
  page.on("console", (m) => m.type() === "error" && list.push(m.text()));
});
test.afterEach(({ page }) => expect(errors.get(page)).toEqual([]));

async function drop(page: Page, files: { name: string; data: Buffer }[]) {
  const transfer = await page.evaluateHandle(
    (list) => {
      const t = new DataTransfer();
      for (const f of list) t.items.add(new File([Uint8Array.from(atob(f.data), (c) => c.charCodeAt(0))], f.name, { type: "image/png" }));
      return t;
    },
    files.map((f) => ({ name: f.name, data: f.data.toString("base64") })),
  );
  const stage = page.locator(".stage");
  await stage.dispatchEvent("dragenter", { dataTransfer: transfer });
  await expect(stage).toHaveClass(/over/);
  await stage.dispatchEvent("dragover", { dataTransfer: transfer });
  await stage.dispatchEvent("drop", { dataTransfer: transfer });
}
const ready = (page: Page) => page.waitForFunction(() => Object.keys(document.querySelector(".stage")!).some((k) => k.startsWith("__react")));

test("drop a screenshot, download the framed PNG", async ({ page }) => {
  await page.goto("./");
  await ready(page);
  const air = detectDevice(1260, 2736).device.id;
  await drop(page, [{ name: "home.png", data: png(1260, 2736) }]);
  await expect(page.getByTestId("device")).toHaveValue(air);
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByTestId("png").click()]);
  expect(file.suggestedFilename()).toBe(`home-${air}.png`);
  const image = sharp(await bytes(file));
  expect(await image.metadata()).toMatchObject({ format: "png", hasAlpha: true });
  const { data } = await image.raw().toBuffer({ resolveWithObject: true });
  expect(data[3]).toBe(0);
});

test("several screenshots become exact, opaque store images in a zip", async ({ page }) => {
  await page.goto("./");
  await ready(page);
  await drop(page, [{ name: "a.png", data: png(1206, 2622) }, { name: "b.png", data: png(2064, 2752) }, { name: "c.png", data: png(1280, 2856) }]);
  await expect(page.locator(".shots button")).toHaveCount(3);
  await page.getByLabel("Headline for store images").fill("Plan your week");
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByTestId("stores").click()]);
  const zip = await bytes(file);
  const found: Record<string, string> = {};
  for (let at = 0; zip.readUInt32LE(at) === 0x04034b50; ) {
    const size = zip.readUInt32LE(at + 18);
    const name = zip.subarray(at + 30, at + 30 + zip.readUInt16LE(at + 26)).toString();
    const start = at + 30 + zip.readUInt16LE(at + 26);
    const meta = await sharp(zip.subarray(start, start + size)).metadata();
    expect(meta.hasAlpha, name).toBe(false);
    found[name] = `${meta.width}x${meta.height}`;
    at = start + size;
  }
  expect(found).toEqual({
    "appstore/iphone-6.3/a.png": "1206x2622", "appstore/iphone-6.9/a.png": "1320x2868", "appstore/ipad-13/b.png": "2064x2752",
    "play/phone/c.png": "1080x1920", "play/feature-graphic/c.png": "1024x500",
  });
});

test("every frame fits its stage", async ({ page }) => {
  await page.goto("./");
  await ready(page);
  const count = await page.getByTestId("device").locator("option").count();
  for (let i = 0; i < count; i++) {
    await page.getByRole("button", { name: "Next frame" }).click();
    const over = await page.evaluate(() => {
      const m = document.querySelector<HTMLElement>(".mount.in")!;
      const f = m.querySelector<HTMLElement>("[data-device]")!;
      return f.offsetWidth > m.clientWidth + 1 || f.offsetHeight > m.clientHeight + 1 ? f.dataset["device"] : "";
    });
    expect(over).toBe("");
  }
});

test("a device page keeps to its device", async ({ page }) => {
  await page.goto("./iphone-17-pro/");
  await expect(page).toHaveTitle("Free iPhone 17 Pro frame (SVG/PNG, MIT)");
  await ready(page);
  await drop(page, [{ name: "a.png", data: png(1206, 2622) }]);
  await expect(page.getByText("also").first()).toBeVisible();
  await expect(page.getByTestId("device")).toHaveValue("iphone-17-pro");
});

test("a shared link opens the same look", async ({ page }) => {
  await page.goto("./?device=pixel-11-pro&finish=canyon&bg=%23ffc857");
  await expect(page.getByTestId("device")).toHaveValue("pixel-11-pro");
  await expect(page.getByTestId("finish")).toHaveValue("canyon");
});

test("an unreadable file is explained", async ({ page }) => {
  await page.goto("./");
  await ready(page);
  await drop(page, [{ name: "bad.png", data: Buffer.from("nope") }]);
  await expect(page.getByRole("status")).toContainText("bad.png isn't an image");
});

test("nothing leaves the site, and nothing scrolls sideways", async ({ page }) => {
  const away: string[] = [];
  page.on("request", (r) => {
    if (r.url().startsWith("http") && !r.url().startsWith("http://127.0.0.1:4173/")) away.push(r.url());
    if (r.method() !== "GET") away.push(`${r.method()} ${r.url()}`);
  });
  await page.goto("./");
  await ready(page);
  await drop(page, [{ name: "a.png", data: png(1206, 2622) }]);
  await Promise.all([page.waitForEvent("download"), page.getByTestId("png").click()]);
  expect(away).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
