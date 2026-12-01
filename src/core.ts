/** The pure part: no Node or DOM APIs, so it runs anywhere. */
export { canTurn, detectDevice, fitDevice, getDevice, listDevices, type Detection } from "./detect.js";
export { GENERIC_IDS, genericDevice, isGenericId, type GenericId, type GenericOptions } from "./generic.js";
export { getMask, type Mask } from "./mask.js";
export { parseBackground, type Background } from "./render/background.js";
export { squirclePath } from "./render/squircle.js";
export { storeLayout, type Label, type Measure, type StoreLayout, type TitleOptions } from "./render/store.js";
export { getFinish, layout, renderSvg, type FrameLayout, type RenderOptions } from "./render/svg.js";
export type { Button, Cutout, Device, Finish } from "./schema.js";
export { canvasSize, describe, listStoreTargets, selectTargets, suits, type Form, type StoreTarget } from "./store/targets.js";
export { VERSION } from "./version.js";
