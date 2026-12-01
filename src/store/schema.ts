import { z } from "zod";

const size = z.strictObject({ width: z.number().int().positive(), height: z.number().int().positive() });

export const targetSchema = z
  .strictObject({
    id: z.string().regex(/^(appstore|play)-[a-z0-9.]+(-[a-z0-9.]+)*$/),
    store: z.enum(["appstore", "play"]),
    /** Output folder, below the one the user names. */
    folder: z.string().min(1),
    /** The store's own name for it. */
    label: z.string().min(1),
    level: z.enum(["required", "recommended", "optional"]),
    note: z.string().optional(),
    platforms: z.array(z.enum(["apple", "android"])).min(1),
    /** Kinds of device whose screenshots belong here. */
    forms: z
      .array(
        z.enum(["phone", "foldable-outer", "foldable-inner", "tablet", "laptop", "desktop", "window", "watch", "tv", "vision"]),
      )
      .min(1),
    /** `fill` uses the bare screenshot, edge to edge. */
    style: z.enum(["device", "frameless", "fill"]),
    /** Accepted sizes. The first of each orientation is the one exported. */
    sizes: z.array(size).min(1),
    /** The store accepts a range and `sizes` is our pick from it. */
    chosenSize: z.boolean().optional(),
    rules: z
      .strictObject({
        minSide: z.number().int().positive(),
        maxSide: z.number().int().positive(),
        aspects: z.array(z.string().regex(/^\d+:\d+$/)),
      })
      .optional(),
    formats: z.array(z.enum(["png", "jpeg"])).min(1),
    alpha: z.boolean(),
    maxBytes: z.number().int().positive().optional(),
    maxCount: z.number().int().positive(),
    /** Store advice to pass on when a title or a device frame is used. */
    warnings: z.strictObject({ title: z.string().optional(), device: z.string().optional() }).optional(),
    sources: z.array(z.url()).min(1),
    checkedAt: z.iso.date(),
    verified: z.boolean(),
  })
  .superRefine((t, ctx) => {
    const r = t.rules;
    if (!r) return;
    t.sizes.forEach((s, i) => {
      const sides = [s.width, s.height];
      if (Math.min(...sides) < r.minSide || Math.max(...sides) > r.maxSide)
        ctx.addIssue({ code: "custom", path: ["sizes", i], message: `sides must be ${r.minSide} to ${r.maxSide}` });
      const fits = r.aspects.some((a) => {
        const [w, h] = a.split(":").map(Number) as [number, number];
        return Math.abs(s.width / s.height - w / h) < 0.005;
      });
      if (!fits) ctx.addIssue({ code: "custom", path: ["sizes", i], message: `aspect must be ${r.aspects.join(" or ")}` });
    });
  });

export type StoreTarget = z.infer<typeof targetSchema>;
export type Form = StoreTarget["forms"][number];

export function parseTarget(input: unknown, label = "target"): StoreTarget {
  const result = targetSchema.safeParse(input);
  if (result.success) return result.data;
  const lines = result.error.issues.map((i) => `  ${i.path.join(".") || "(root)"}: ${i.message}`);
  throw new Error(`Invalid store target ${label}:\n${lines.join("\n")}`);
}
