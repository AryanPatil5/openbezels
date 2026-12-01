import { z } from "zod";
import type { Chrome } from "./window.js";
import { corners } from "./render/squircle.js";

/**
 * Every length is in native screen pixels. The origin is the top-left of the
 * screen panel for cutouts and the top-left of the body for buttons, with the
 * device in portrait.
 */

const hex = z.string().regex(/^#[0-9a-f]{6}$/i, "expected a #rrggbb color");
const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "expected kebab-case");
const px = z.number().nonnegative();
/** Whole pixels, so the screenshot lands on the pixel grid. */
const ipx = z.number().int().nonnegative();
const size = z.number().positive();

/** One radius, or top-left, top-right, bottom-right, bottom-left. */
const radius = z.union([px, z.tuple([px, px, px, px])]);

export const cutoutSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("none") }),
  /** Pill centered horizontally, `top` px below the screen edge. */
  z.strictObject({ type: z.literal("island"), width: size, height: size, top: px }),
  /** Circle centered horizontally unless `x` (center) is given. */
  z.strictObject({ type: z.literal("punch-hole"), diameter: size, top: px, x: px.optional() }),
  /** Attached to the top edge, centered horizontally. */
  z.strictObject({ type: z.literal("notch"), width: size, height: size, cornerRadius: px }),
]);

export const buttonSchema = z.strictObject({
  side: z.enum(["left", "right", "top", "bottom"]),
  /** Distance from the top (left/right) or left (top/bottom) of the body. */
  offset: px,
  length: size,
  /** How far the button stands proud of the body. 0 draws it flush. */
  protrusion: ipx,
});

/** Drawn below the body and centered on it. */
export const standSchema = z.strictObject({
  type: z.enum(["laptop", "desktop"]),
  width: ipx,
  height: ipx,
});

export const gradientStopSchema = z.strictObject({
  at: z.number().min(0).max(1),
  color: hex,
});

export const finishSchema = z.strictObject({
  id,
  label: z.string().min(1),
  bodyColor: hex,
  /** Stops across the metal edge: 0 is the outside of the body, 1 meets the black border. */
  edgeGradient: z.array(gradientStopSchema).min(2),
});

const ascending = (stops: { at: number }[]) =>
  stops.every((s, i) => i === 0 || s.at >= stops[i - 1]!.at);

export const deviceSchema = z
  .strictObject({
    $schema: z.string().optional(),
    id,
    displayName: z.string().min(1),
    platform: z.enum(["ios", "ipados", "macos", "watchos", "android", "generic"]),
    year: z.number().int().min(2007).max(2100),
    screen: z.strictObject({ width: z.number().int().positive(), height: z.number().int().positive() }),
    /** Other screenshot sizes the device takes, such as a Mac's scaled modes. */
    screenshotSizes: z.array(z.strictObject({ width: size, height: size })).optional(),
    body: z.strictObject({ width: size, height: size, cornerRadius: radius }),
    /** Distance from the body edge to the screen. */
    screenInset: z.strictObject({ top: ipx, right: ipx, bottom: ipx, left: ipx }),
    screenCornerRadius: radius,
    /** Width of the visible metal edge. The rest of the inset is black border. */
    rim: px,
    /** 0 is a circular arc, 1 is the smoothest continuous corner. */
    cornerSmoothing: z.number().min(0).max(1),
    bezelColor: hex,
    cutout: cutoutSchema,
    buttons: z.array(buttonSchema),
    stand: standSchema.optional(),
    finishes: z.array(finishSchema).min(1),
    aliases: z.array(id),
    sources: z.array(z.url()).min(1),
    checkedAt: z.iso.date(),
    /** True only when every number in the spec is backed by a source. */
    verified: z.boolean(),
    /** Fields no source backs, with how the value was chosen. */
    unverified: z.array(z.strictObject({ field: z.string().min(1), note: z.string().min(1) })),
  })
  .superRefine((d, ctx) => {
    const fail = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: "custom", path, message });
    const near = (a: number, b: number) => Math.abs(a - b) <= 1;
    const { top, right, bottom, left } = d.screenInset;

    if (!near(left + d.screen.width + right, d.body.width))
      fail(["screenInset"], "left + screen.width + right must equal body.width");
    if (!near(top + d.screen.height + bottom, d.body.height))
      fail(["screenInset"], "top + screen.height + bottom must equal body.height");
    if (d.platform === "generic") fail(["platform"], "generic frames are built in code, not from specs");
    if (d.rim > Math.min(top, right, bottom, left)) fail(["rim"], "rim is wider than the screen inset");
    if (d.verified !== (d.unverified.length === 0))
      fail(["verified"], "verified must be true exactly when unverified is empty");
    if (new Set(d.finishes.map((f) => f.id)).size !== d.finishes.length)
      fail(["finishes"], "finish ids must be unique");
    d.finishes.forEach((f, i) => {
      if (!ascending(f.edgeGradient)) fail(["finishes", i, "edgeGradient"], "stops must be ascending");
    });
    d.buttons.forEach((b, i) => {
      const span = b.side === "left" || b.side === "right" ? d.body.height : d.body.width;
      const [tl, tr, br, bl] = corners(d.body.cornerRadius);
      const [start, end] = { left: [tl, bl], right: [tr, br], top: [tl, tr], bottom: [bl, br] }[b.side] as [number, number];
      if (b.offset < start || b.offset + b.length > span - end)
        fail(["buttons", i], "button runs into a corner or past the body");
    });
    d.screenshotSizes?.forEach((s, i) => {
      if (Math.abs(s.width / s.height / (d.screen.width / d.screen.height) - 1) > 0.01)
        fail(["screenshotSizes", i], "must have the screen's aspect ratio");
    });
    const c = d.cutout;
    const cutoutBox =
      c.type === "island" ? [c.width, c.top + c.height]
      : c.type === "notch" ? [c.width, c.height]
      : c.type === "punch-hole" ? [c.diameter, c.top + c.diameter]
      : [0, 0];
    if (cutoutBox[0]! > d.screen.width || cutoutBox[1]! > d.screen.height)
      fail(["cutout"], "cutout does not fit on the screen");
  });

/** `chrome` only appears on window frames, which are built in code. */
export type Device = z.infer<typeof deviceSchema> & { chrome?: Chrome };
export type Finish = z.infer<typeof finishSchema>;
export type Cutout = z.infer<typeof cutoutSchema>;
export type Button = z.infer<typeof buttonSchema>;

/** Parse an untrusted spec. Throws with one readable line per problem. */
export function parseDevice(input: unknown, label = "spec"): Device {
  const result = deviceSchema.safeParse(input);
  if (result.success) return result.data;
  const lines = result.error.issues.map((i) => `  ${i.path.join(".") || "(root)"}: ${i.message}`);
  throw new Error(`Invalid device spec ${label}:\n${lines.join("\n")}`);
}
