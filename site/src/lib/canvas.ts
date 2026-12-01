import {
  canvasSize, describe, layout, listStoreTargets, parseBackground, renderSvg, squirclePath, storeLayout, suits,
  type Device, type RenderOptions, type StoreTarget,
} from "openbezels/core";
import { encodeRgbPng } from "./png";

export interface Look {
  finish?: string;
  style: "device" | "frameless";
  background: string;
}

export interface Placed {
  image: CanvasImageSource & { width: number; height: number };
  device: Device;
  landscape: boolean;
}

const loadSvg = (svg: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("The browser couldn't draw this frame."));
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });

function surface(width: number, height: number, opaque = false) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { alpha: !opaque });
  if (!context) throw new Error("This browser can't draw the image.");
  context.imageSmoothingQuality = "high";
  return { canvas, context };
}

/** Cover the screen from the top, so a shot of another shape is cropped and never stretched. */
export function coverCrop(shot: { width: number; height: number }, screen: { width: number; height: number }) {
  const scale = Math.max(screen.width / shot.width, screen.height / shot.height);
  const width = screen.width / scale;
  const height = screen.height / scale;
  return { x: (shot.width - width) / 2, y: 0, width, height };
}

async function drawFramed({ image, device, landscape }: Placed, options: RenderOptions) {
  const box = layout(device, options);
  const { canvas, context } = surface(box.width, box.height);
  const [under, over] = await Promise.all([
    loadSvg(renderSvg(device, { ...options, part: "under" })),
    loadSvg(renderSvg(device, { ...options, part: "over" })),
  ]);
  const { x, y, width, height, cornerRadius } = box.screen;
  context.drawImage(under, 0, 0, box.width, box.height);
  context.save();
  context.translate(x, y);
  context.clip(new Path2D(squirclePath(0, 0, width, height, cornerRadius, device.cornerSmoothing)));
  const crop = coverCrop(image, { width, height });
  context.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, width, height);
  context.restore();
  context.drawImage(over, 0, 0, box.width, box.height);
  return { canvas, box, landscape };
}

const base = (p: Placed, look: Look): RenderOptions => ({
  landscape: p.landscape,
  style: look.style,
  ...(look.finish && p.device.finishes.some((f) => f.id === look.finish) && { finish: look.finish }),
});

export async function framedPng(placed: Placed, look: Look): Promise<Blob> {
  const { canvas } = await drawFramed(placed, { ...base(placed, look), background: look.background });
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("The browser couldn't save the image."))), "image/png"),
  );
}

/** The frame on its own, see-through where the screenshot goes. */
export const emptySvg = (device: Device, look: Look) =>
  renderSvg(device, { style: look.style, ...(look.finish && { finish: look.finish }) });

/** The required and recommended store sizes a screenshot belongs in. */
export const targetsFor = (device: Device): StoreTarget[] =>
  listStoreTargets().filter((t) => t.level !== "optional" && suits(t, device));

const measure = (() => {
  let context: CanvasRenderingContext2D | null = null;
  return (text: string, size: number, _font: string, weight: number) => {
    context ??= document.createElement("canvas").getContext("2d");
    if (!context) return text.length * size * 0.6;
    context.font = `${weight} 100px "Inter Variable", system-ui, sans-serif`;
    return (context.measureText(text).width / 100 - 0.018 * text.length) * size;
  };
})();

export async function storePng(placed: Placed, target: StoreTarget, look: Look, title: string): Promise<Blob> {
  const { image, device, landscape } = placed;
  const size = canvasSize(target, image);
  const { canvas, context } = surface(size.width, size.height, true);
  if (target.style === "fill") {
    const crop = coverCrop(image, size);
    context.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, size.width, size.height);
  } else {
    const style = target.style === "frameless" ? "frameless" : look.style;
    const { backgroundSvg, labels, area } = storeLayout(
      size,
      {
        ...(parseBackground(look.background) && { background: look.background }),
        ...(title.trim() && { title: { text: title } }),
        wideShot: image.width > image.height,
      },
      measure,
    );
    context.drawImage(await loadSvg(backgroundSvg), 0, 0, size.width, size.height);
    context.textAlign = "center";
    for (const l of labels) {
      context.font = `${l.weight} ${l.size}px "Inter Variable", system-ui, sans-serif`;
      context.letterSpacing = `${l.letterSpacing}px`;
      context.fillStyle = l.color;
      context.fillText(l.text, l.x, l.y);
    }
    const options = { ...base({ image, device, landscape }, { ...look, style }), shadow: true, padding: 0 };
    const framed = await drawFramed(placed, options);
    const flat = layout(device, { ...options, shadow: false });
    const scale = Math.min(area.width / flat.width, area.height / flat.height);
    const dx = (framed.box.screen.x - flat.screen.x) * scale;
    const dy = (framed.box.screen.y - flat.screen.y) * scale;
    context.drawImage(
      framed.canvas,
      area.x + (area.width - flat.width * scale) / 2 - dx,
      area.y + (area.height - flat.height * scale) / 2 - dy,
      framed.box.width * scale,
      framed.box.height * scale,
    );
  }
  const blob = await encodeRgbPng(context.getImageData(0, 0, size.width, size.height));
  if (target.maxBytes && blob.size > target.maxBytes)
    return new Promise((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("The browser couldn't save the image."))), "image/jpeg", 0.92),
    );
  return blob;
}

export const platformOf = (device: Device) => describe(device).platform;
