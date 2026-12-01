import { fileURLToPath } from "node:url";

const file = (name: string) => fileURLToPath(new URL(`../../fonts/${name}`, import.meta.url));

/** resvg font setup that draws the same text on every machine. */
export const FONTS = {
  fontFiles: [file("Inter-Medium.ttf"), file("Inter-Bold.ttf")],
  loadSystemFonts: false,
  defaultFontFamily: "Inter",
};
