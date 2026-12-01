import { frameModel, type FrameProps, type Size } from "./dom/model.js";
import type { Cutout } from "./schema.js";

const ATTRIBUTES = ["src", "alt", "device", "finish", "style", "frame-style", "shadow", "landscape", "radius", "cutout", "url", "width", "height", "loading"] as const;

const CSS = `
:host{display:inline-block;width:100%;position:relative}
:host([hidden]){display:none}
.frame{position:relative;display:block;width:100%}
svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
img{position:absolute;max-width:none;margin:0;object-fit:fill;-webkit-mask-size:100% 100%;mask-size:100% 100%}
`;

const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Importing this on a server must not fail.
const Base: typeof HTMLElement = globalThis.HTMLElement ?? (class {} as unknown as typeof HTMLElement);

let count = 0;

/** `<device-frame device="iphone-17-pro" finish="silver" src="/shot.png" alt="Home screen">` */
export class DeviceFrameElement extends Base {
  static observedAttributes: readonly string[] = ATTRIBUTES;

  private readonly idBase = `obe${++count}`;
  private natural: (Size & { src: string }) | undefined;
  private queued = false;

  connectedCallback(): void {
    if (!this.shadowRoot) {
      const root = this.attachShadow({ mode: "open" });
      root.innerHTML = `<style>${CSS}</style><span class="frame"><svg aria-hidden="true" focusable="false"></svg><img part="screenshot"><svg aria-hidden="true" focusable="false"></svg></span>`;
      const img = root.querySelector("img")!;
      img.addEventListener("load", () => {
        this.natural = { src: this.getAttribute("src") ?? "", width: img.naturalWidth, height: img.naturalHeight };
        this.draw();
        this.dispatchEvent(new Event("load"));
      });
      img.addEventListener("error", () => this.dispatchEvent(new Event("error")));
    }
    this.draw();
  }

  attributeChangedCallback(): void {
    if (this.queued || !this.shadowRoot) return;
    this.queued = true;
    queueMicrotask(() => {
      this.queued = false;
      this.draw();
    });
  }

  private flag(name: string): boolean | undefined {
    const value = this.getAttribute(name);
    return value === null ? undefined : value !== "false";
  }

  private number(name: string): number | undefined {
    const value = Number(this.getAttribute(name) ?? NaN);
    return Number.isFinite(value) ? value : undefined;
  }

  private draw(): void {
    const root = this.shadowRoot;
    if (!root) return;
    const src = this.getAttribute("src") ?? "";
    const [under, over] = [...root.querySelectorAll("svg")] as [SVGSVGElement, SVGSVGElement];
    const img = root.querySelector("img")!;
    const frame = root.querySelector<HTMLElement>(".frame")!;

    // style="frameless" matches the React prop. It is not valid CSS, so browsers skip it.
    const style = this.getAttribute("frame-style") ?? this.getAttribute("style")?.trim();
    const cutout = this.getAttribute("cutout");
    const [radius, width, height] = [this.number("radius"), this.number("width"), this.number("height")];
    const url = this.getAttribute("url");
    const props: FrameProps = {
      device: this.getAttribute("device") ?? "auto",
      finish: this.getAttribute("finish") ?? undefined,
      style: style === "frameless" ? "frameless" : undefined,
      shadow: this.flag("shadow"),
      landscape: this.flag("landscape"),
      ...(radius !== undefined && { radius }),
      ...(cutout && { cutout: cutout as Cutout["type"] }),
      ...(url !== null && { url }),
    };
    const given = width && height ? { width, height } : undefined;
    const size = this.natural?.src === src ? this.natural : given;

    if (img.getAttribute("loading") !== this.getAttribute("loading")) {
      const loading = this.getAttribute("loading");
      if (loading) img.setAttribute("loading", loading);
      else img.removeAttribute("loading");
    }
    img.alt = this.getAttribute("alt") ?? "";
    if (src && img.getAttribute("src") !== src) img.src = src;

    let model;
    try {
      model = frameModel(props, size, this.idBase);
    } catch (e) {
      // A bad attribute shouldn't take the page's screenshot away.
      console.error(e instanceof Error ? e.message : e);
      model = frameModel({ device: "auto" }, size, this.idBase);
    }
    if (model.warning) console.error(model.warning);
    frame.style.aspectRatio = `${model.width} / ${model.height}`;
    for (const [el, body] of [[under, model.under], [over, model.over]] as const) {
      el.setAttribute("viewBox", `0 0 ${model.width} ${model.height}`);
      el.innerHTML = body;
    }
    Object.assign(img.style, model.screen);
    img.style.setProperty("-webkit-mask-image", model.mask);
    img.style.setProperty("mask-image", model.mask);
    this.dataset["resolved"] = escapeXml(model.device.id);
  }
}

export function defineDeviceFrame(name = "device-frame"): void {
  if (globalThis.customElements && !customElements.get(name)) customElements.define(name, DeviceFrameElement);
}

defineDeviceFrame();
