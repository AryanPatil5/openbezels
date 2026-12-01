"use client";
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ImgHTMLAttributes, type ReactElement } from "react";
import { frameModel, type FrameProps, type Size } from "./dom/model.js";

export interface DeviceFrameProps extends Omit<FrameProps, "style"> {
  src: string;
  /** Describes the screenshot. The frame itself is hidden from assistive tech. */
  alt?: string;
  /** `frameless` for the rounded screen alone, or CSS for the outer element. */
  style?: "device" | "frameless" | CSSProperties;
  /** CSS for the outer element, alongside a frame style. */
  css?: CSSProperties;
  className?: string;
  /** The screenshot's own size. Lets `device="auto"` and generic frames render without waiting for it. */
  width?: number;
  height?: number;
  /** More attributes for the `<img>`. */
  imgProps?: Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "style">;
}

const LAYER: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", overflow: "visible" };

export function DeviceFrame(props: DeviceFrameProps): ReactElement {
  const { src, alt = "", style, css, className, width, height, imgProps, ...rest } = props;
  const frameStyle = typeof style === "string" ? style : undefined;
  const ownCss = typeof style === "object" ? { ...style, ...css } : css;
  const [loaded, setLoaded] = useState<Size & { src: string }>();
  const image = useRef<HTMLImageElement>(null);
  const prefix = `ob${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  const read = () => {
    const el = image.current;
    if (el?.naturalWidth) setLoaded({ src, width: el.naturalWidth, height: el.naturalHeight });
  };
  // An image that loaded before hydration never fires onLoad.
  useEffect(read, [src]);

  const given = width !== undefined && height !== undefined ? { width, height } : undefined;
  const size = loaded?.src === src ? loaded : given;
  const { device, finish, shadow, landscape, radius, cutout, url } = rest;
  const model = useMemo(
    () => frameModel({ device, finish, shadow, landscape, style: frameStyle, ...(radius !== undefined && { radius }), ...(cutout && { cutout }), ...(url !== undefined && { url }) }, size, prefix),
    [device, finish, shadow, landscape, frameStyle, radius, cutout, url, size?.width, size?.height, prefix],
  );

  useEffect(() => {
    if (model.warning) console.error(model.warning);
  }, [model.warning]);

  return (
    <span
      className={className}
      data-device={model.device.id}
      style={{ position: "relative", display: "inline-block", width: "100%", aspectRatio: `${model.width} / ${model.height}`, ...ownCss }}
    >
      <svg aria-hidden="true" focusable="false" viewBox={`0 0 ${model.width} ${model.height}`} style={LAYER} dangerouslySetInnerHTML={{ __html: model.under }} />
      <img
        {...imgProps}
        ref={image}
        src={src}
        alt={alt}
        onLoad={(e) => {
          read();
          imgProps?.onLoad?.(e);
        }}
        style={{
          position: "absolute", ...model.screen, maxWidth: "none", margin: 0, objectFit: "fill",
          maskImage: model.mask, maskSize: "100% 100%", WebkitMaskImage: model.mask, WebkitMaskSize: "100% 100%",
        }}
      />
      <svg aria-hidden="true" focusable="false" viewBox={`0 0 ${model.width} ${model.height}`} style={LAYER} dangerouslySetInnerHTML={{ __html: model.over }} />
    </span>
  );
}
