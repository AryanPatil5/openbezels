import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { detectDevice, listDevices } from "../src/detect.js";
import { DeviceFrame } from "../src/react.js";

describe("DeviceFrame", () => {
  it.each(listDevices().map((d) => d.id))("renders %s on the server", (id) => {
    const html = renderToStaticMarkup(<DeviceFrame device={id} src="/shot.png" alt="Home" />);
    expect(html).toContain(`data-device="${id}"`);
    expect(html).not.toMatch(/NaN|Infinity/);
  });
  it("keeps the alt text and hides the frame", () => {
    const html = renderToStaticMarkup(<DeviceFrame device="iphone-17-pro" src="/shot.png" alt="Home screen" />);
    expect(html).toContain('alt="Home screen"');
    const svgs = html.match(/<svg [^>]*viewBox[^>]*style/g)!;
    expect(svgs).toHaveLength(2);
    for (const svg of svgs) expect(svg).toContain('aria-hidden="true"');
  });
  it("goes by the size it's given", () => {
    const auto = (w: number, h: number) => renderToStaticMarkup(<DeviceFrame device="auto" src="a" width={w} height={h} />);
    expect(auto(1206, 2622)).toContain(`data-device="${detectDevice(1206, 2622).device.id}"`);
    expect(auto(1081, 2403)).toContain('data-device="generic-phone"');
    const ratio = (html: string) => /aspect-ratio:(\d+) \/ (\d+)/.exec(html)!.slice(1).map(Number) as [number, number];
    const [w, h] = ratio(auto(2622, 1206));
    expect(w).toBeGreaterThan(h);
  });
  it("takes a frame style or CSS in style, and both with css", () => {
    const frameless = renderToStaticMarkup(<DeviceFrame device="iphone-17-pro" src="a" style="frameless" css={{ maxWidth: 300 }} />);
    expect(frameless).toContain("max-width:300px");
    expect(frameless).not.toContain("#050506");
    expect(renderToStaticMarkup(<DeviceFrame device="iphone-17-pro" src="a" style={{ maxWidth: 200 }} />)).toContain("max-width:200px");
  });
  it("gives every frame on a page its own ids", () => {
    const html = renderToStaticMarkup(<>{[1, 2, 3].map((i) => <DeviceFrame key={i} device="macbook-air-13" src="a" shadow />)}</>);
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    expect(ids.length).toBeGreaterThan(3);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("escapes what it draws", () => {
    const html = renderToStaticMarkup(<DeviceFrame device="generic-browser" src="a" width={1440} height={900} url={'<img onerror="x">'} />);
    expect(html).not.toContain("<img onerror");
  });
  it("passes image attributes through", () => {
    expect(renderToStaticMarkup(<DeviceFrame device="iphone-air" src="a" imgProps={{ loading: "lazy" }} />)).toContain('loading="lazy"');
  });
  it("survives a finish the device lacks", () => {
    const html = renderToStaticMarkup(<DeviceFrame device="iphone-air" finish="deep-blue" src="a" />);
    expect(html).toBe(renderToStaticMarkup(<DeviceFrame device="iphone-air" src="a" />));
  });
  it("names the choices for an unknown device", () => {
    expect(() => renderToStaticMarkup(<DeviceFrame device="nokia" src="a" />)).toThrow(/unknown device "nokia"/);
  });
});
