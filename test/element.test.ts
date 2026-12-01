// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { detectDevice } from "../src/detect.js";
import "../src/element.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
const make = (html: string) => {
  document.body.innerHTML = html;
  return document.body.firstElementChild as HTMLElement;
};
const parts = (el: HTMLElement) => ({
  img: el.shadowRoot!.querySelector("img")!,
  svgs: [...el.shadowRoot!.querySelectorAll("svg")],
  frame: el.shadowRoot!.querySelector<HTMLElement>(".frame")!,
});

describe("<device-frame>", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("draws the frame around a real, described image", () => {
    const el = make('<device-frame device="iphone-17-pro" src="shot.png" alt="Home screen"></device-frame>');
    const { img, svgs } = parts(el);
    expect(img.alt).toBe("Home screen");
    expect(img.getAttribute("src")).toBe("shot.png");
    expect(svgs.every((s) => s.getAttribute("aria-hidden") === "true")).toBe(true);
    expect(el.dataset["resolved"]).toBe("iphone-17-pro");
  });
  it("redraws once for several attribute changes", async () => {
    const el = make('<device-frame device="iphone-17-pro" src="a.png"></device-frame>');
    const before = parts(el).svgs[1]!.innerHTML;
    el.setAttribute("device", "iphone-air");
    el.setAttribute("finish", "light-gold");
    await settle();
    expect(el.dataset["resolved"]).toBe("iphone-air");
    expect(parts(el).svgs[1]!.innerHTML).not.toBe(before);
  });
  it("detects the device once the image has loaded", () => {
    const el = make('<device-frame device="auto" src="a.png"></device-frame>');
    const { img } = parts(el);
    Object.defineProperty(img, "naturalWidth", { value: 2622 });
    Object.defineProperty(img, "naturalHeight", { value: 1206 });
    img.dispatchEvent(new Event("load"));
    expect(el.dataset["resolved"]).toBe(detectDevice(2622, 1206).device.id);
    const [w, h] = parts(el).svgs[0]!.getAttribute("viewBox")!.split(" ").slice(2).map(Number) as [number, number];
    expect(w).toBeGreaterThan(h);
  });
  it.each(["style", "frame-style"])("goes frameless by the %s attribute", (name) => {
    const el = make(`<device-frame device="iphone-17-pro" ${name}="frameless" src="a.png"></device-frame>`);
    expect(parts(el).svgs[1]!.innerHTML).not.toContain("#050506");
  });
  it("keeps the screenshot when an attribute is wrong", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const el = make('<device-frame device="nokia" src="a.png" alt="Still here"></device-frame>');
    expect(error).toHaveBeenCalledWith(expect.stringContaining('unknown device "nokia"'));
    expect(parts(el).img.alt).toBe("Still here");
  });
  it("keeps the device when only the finish is wrong", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const el = make('<device-frame device="iphone-17-pro" finish="deep-blue" src="a.png"></device-frame>');
    el.setAttribute("device", "iphone-duo-outer");
    await settle();
    expect(el.dataset["resolved"]).toBe("iphone-duo-outer");
    expect(error).toHaveBeenCalledWith(expect.stringContaining("night-sky, star-white"));
  });
  it("forwards loading and errors", async () => {
    const el = make('<device-frame device="iphone-air" src="a.png" loading="lazy"></device-frame>');
    expect(parts(el).img.getAttribute("loading")).toBe("lazy");
    const failed = vi.fn();
    el.addEventListener("error", failed);
    parts(el).img.dispatchEvent(new Event("error"));
    expect(failed).toHaveBeenCalledOnce();
  });
});
