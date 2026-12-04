# openbezels

License-clean, code-drawn device frames for iPhone, iPad, Mac, Android, browsers and windows, with upload-ready App Store and Play Store sizes. SVG, React and a one-line CLI. MIT.

**[Try it in your browser](https://aryanpatil5.github.io/openbezels/).** Nothing is uploaded.

![Dropping a screenshot into the site and switching between iPhone, iPad, Pixel, MacBook and browser frames](https://raw.githubusercontent.com/AryanPatil5/openbezels/main/docs/demo.gif)

<!-- To record it again: npx tsx scripts/record-demo.ts -->

## Quick start

### Command line

```bash
npx openbezels frame shot.png
```

That writes `shot_framed.png`, in the device your screenshot came from. Needs Node 20 or later.

```bash
# A whole folder
npx openbezels frame ./screenshots --device iphone-17-pro --finish silver --out ./framed

# Every required and recommended App Store and Google Play size, with a headline
npx openbezels frame ./screenshots --store all --title "Plan your week" --background "#6d8bff,#c9a7ff"

# Just the rounded screen, with a soft shadow
npx openbezels frame shot.png --style frameless

# A browser or desktop window
npx openbezels frame site.png --device generic-browser --url example.com

# What's available
npx openbezels list
npx openbezels stores

# Which device a screenshot (or a whole folder) matches, without framing it
npx openbezels detect ./screenshots

# Pin the match in CI: fails if the screenshot doesn't fit
npx openbezels detect shot.png --device iphone-17-pro

# Machine-readable output, for scripting
npx openbezels frame ./screenshots --out ./framed --json

# Frame a screen recording. Needs ffmpeg on the PATH; nothing closed-source ships with this package
npx openbezels video recording.mp4 --device iphone-17-pro --finish silver
```

| Option | |
| --- | --- |
| `--device <id>` | Device to use. Detected from the image size when left out. |
| `--finish <id>` | Device finish. |
| `--style <device\|frameless>` | The whole device, or its rounded screen alone. |
| `--out <path>` | Output file or folder. Screenshots are never overwritten. |
| `--background <value>` | Hex color, `"#hex,#hex"` gradient, `gradient` or `transparent`. |
| `--padding <px>` | Space around the device. 10% with a background, otherwise none. |
| `--shadow`, `--no-shadow` | Soft drop shadow. Frameless and store images have one already. |
| `--landscape` | Stop unless the screenshots are landscape. Orientation is detected either way. |
| `--bezels <dir>` | [Your own bezel PNGs](#bring-your-own-bezels). |
| `--store <targets>` | `all`, `appstore`, `play`, or [target ids](#store-targets). |
| `--title`, `--title-font`, `--title-color`, `--title-size` | Headline on store images. |
| `--radius <px>`, `--cutout <type>`, `--url <text>` | Generic and window frames. |

**How a device is chosen.** An exact resolution match comes first. When several devices share it, the newest is used and the rest are listed, so an iPhone 17 Pro screenshot needs `--device iphone-17-pro`. With no match, the closest generic frame is used. The CLI says which every time.

**Repeatable runs.** Put this in `openbezels.config.json` and run `npx openbezels`:

```json
{
  "$schema": "./node_modules/openbezels/schema/config.json",
  "input": "./screenshots",
  "devices": ["iphone-17-pro"],
  "finish": { "iphone-17-pro": "silver" },
  "background": "#0f4c5c",
  "store": ["appstore", "play"],
  "locales": {
    "en-US": { "titles": { "home": "Plan your week", "list": "See it all" } },
    "ja": { "title": "一週間の予定を、ワンタップで" }
  }
}
```

Each locale reads its own folder (`screenshots/en-US`) and writes its own (`store/appstore/iphone-6.9/en-US`). Headlines in scripts Inter doesn't cover use your system's fonts, or pass a file with `titleFont`.

### React

```bash
npm install openbezels
```

```jsx
import { DeviceFrame } from "openbezels/react";

<DeviceFrame device="iphone-17-pro" finish="silver" src="/shot.png" alt="Home screen" />
<DeviceFrame device="auto" src="/shot.png" alt="Home screen" />
<DeviceFrame style="frameless" src="/shot.png" alt="Home screen" css={{ maxWidth: 320 }} />
```

Inline SVG, responsive, server-rendered, nothing but React. The screenshot is a real image with its alt text, and the frame is hidden from screen readers.

Without React, use the web component. [Examples for HTML, Astro, Docusaurus and React](examples).

```html
<script type="module" src="https://unpkg.com/openbezels/dist/device-frame.js"></script>
<device-frame device="iphone-17-pro" finish="silver" src="shot.png" alt="Home screen"></device-frame>
```

### API

```js
import { frame } from "openbezels";
import { writeFile } from "node:fs/promises";

const png = await frame({ input: "shot.png", finish: "silver", shadow: true });
await writeFile("framed.png", png);
```

```js
import { detectDevice, exportStore, getDevice, getMask, listDevices, listStoreTargets, renderSvg } from "openbezels";

detectDevice(1260, 2736).device.id; // "iphone-air"
renderSvg(getDevice("pixel-10-pro"), { finish: "jade", src: "shot.png" }); // SVG string
getMask(getDevice("iphone-air")); // screen rectangle, corners and outline, to composite yourself

const { files, errors, notes } = await exportStore({ input: "./screenshots", out: "./store", store: "all" });
```

`openbezels/core` has the same drawing and detection with no Node code, for browsers and workers.

### GitHub Action

```yaml
on: workflow_dispatch
jobs:
  frame:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: AryanPatil5/openbezels@main
        with:
          screenshots: screenshots
          stores: all
          title: Plan your week
```

The images are uploaded as an artifact. [Every input](action.yml).

### Agent skill

Lets a coding agent handle "frame my screenshots for the App Store and Play Store":

```bash
npx skills add AryanPatil5/openbezels
```

## Devices

<!-- devices:start -->

| Device | Id | Screenshot | Finishes | Verified |
| --- | --- | --- | --- | --- |
| [Apple Watch Series 12 46mm](https://aryanpatil5.github.io/openbezels/apple-watch-series-12-46mm/) | `apple-watch-series-12-46mm` | 416 × 496 | Black, Space Gray, Light Gold, Dark Bronze, Natural titanium, Radiant Gold titanium | [Partly](specs/devices/apple-watch-series-12-46mm.json) |
| [Galaxy S26](https://aryanpatil5.github.io/openbezels/galaxy-s26/) | `galaxy-s26` | 1080 × 2340 | Black, White, Cobalt Violet, Sky Blue | [Partly](specs/devices/galaxy-s26.json) |
| [iPad Air 11"](https://aryanpatil5.github.io/openbezels/ipad-air-11/) | `ipad-air-11` | 1640 × 2360 | Space Gray, Starlight, Blue, Purple | [Partly](specs/devices/ipad-air-11.json) |
| [iPad Air 13"](https://aryanpatil5.github.io/openbezels/ipad-air-13/) | `ipad-air-13` | 2048 × 2732 | Space Gray, Starlight, Blue, Purple | [Partly](specs/devices/ipad-air-13.json) |
| [iPhone 18 Pro](https://aryanpatil5.github.io/openbezels/iphone-18-pro/) | `iphone-18-pro` | 1206 × 2622 | Black, Silver, Glacier, Burgundy | [Partly](specs/devices/iphone-18-pro.json) |
| [iPhone 18 Pro Max](https://aryanpatil5.github.io/openbezels/iphone-18-pro-max/) | `iphone-18-pro-max` | 1320 × 2868 | Black, Silver, Glacier, Burgundy | [Partly](specs/devices/iphone-18-pro-max.json) |
| [iPhone Duo (inner display)](https://aryanpatil5.github.io/openbezels/iphone-duo-inner/) | `iphone-duo-inner` | 2853 × 2007<br>2670 × 1878 | Night Sky, Star White | [Partly](specs/devices/iphone-duo-inner.json) |
| [iPhone Duo (outer display)](https://aryanpatil5.github.io/openbezels/iphone-duo-outer/) | `iphone-duo-outer` | 1398 × 2034 | Night Sky, Star White | [Partly](specs/devices/iphone-duo-outer.json) |
| [MacBook Air 13"](https://aryanpatil5.github.io/openbezels/macbook-air-13/) | `macbook-air-13` | 2560 × 1664<br>2940 × 1912 | Sky Blue, Silver, Starlight, Midnight | [Partly](specs/devices/macbook-air-13.json) |
| [MacBook Pro 14"](https://aryanpatil5.github.io/openbezels/macbook-pro-14/) | `macbook-pro-14` | 3024 × 1964 | Space Black, Silver | [Partly](specs/devices/macbook-pro-14.json) |
| [Pixel 11 Pro](https://aryanpatil5.github.io/openbezels/pixel-11-pro/) | `pixel-11-pro` | 1280 × 2856 | Obsidian, Fog, Canyon, Olive | [Partly](specs/devices/pixel-11-pro.json) |
| [iPad Pro 13"](https://aryanpatil5.github.io/openbezels/ipad-pro-13/) | `ipad-pro-13` | 2064 × 2752 | Silver, Space Black | [Partly](specs/devices/ipad-pro-13.json) |
| [iPhone 17](https://aryanpatil5.github.io/openbezels/iphone-17/) | `iphone-17` | 1206 × 2622 | Black, White, Mist Blue, Sage, Lavender | [Partly](specs/devices/iphone-17.json) |
| [iPhone 17 Pro](https://aryanpatil5.github.io/openbezels/iphone-17-pro/) | `iphone-17-pro` | 1206 × 2622 | Silver, Cosmic Orange, Deep Blue | [Partly](specs/devices/iphone-17-pro.json) |
| [iPhone 17 Pro Max](https://aryanpatil5.github.io/openbezels/iphone-17-pro-max/) | `iphone-17-pro-max` | 1320 × 2868 | Silver, Cosmic Orange, Deep Blue | [Partly](specs/devices/iphone-17-pro-max.json) |
| [iPhone Air](https://aryanpatil5.github.io/openbezels/iphone-air/) | `iphone-air` | 1260 × 2736 | Space Black, Cloud White, Light Gold, Sky Blue | [Partly](specs/devices/iphone-air.json) |
| [Pixel 10 Pro](https://aryanpatil5.github.io/openbezels/pixel-10-pro/) | `pixel-10-pro` | 1280 × 2856 | Obsidian, Porcelain, Moonstone, Jade | [Partly](specs/devices/pixel-10-pro.json) |
| Generic phone | `generic-phone` | Any | Black, Silver | Own design |
| Generic tablet | `generic-tablet` | Any | Black, Silver | Own design |
| Generic laptop | `generic-laptop` | Any | Black, Silver | Own design |
| Generic desktop | `generic-desktop` | Any | Black, Silver | Own design |
| Generic browser | `generic-browser` | Any | Light, Dark | Own design |
| Generic window | `generic-window` | Any | Light, Dark | Own design |

<!-- devices:end -->

"Partly" means some measurements aren't published by the maker. Each spec lists its sources, and every number no source backs with how it was chosen. Finish colors are always approximations.

## Store targets

`--store all` makes every required and recommended target that suits your screenshots. Each file is checked for exact size, format, transparency and file size before it's written. Sizes come from [Apple](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/) and [Google](https://support.google.com/googleplay/android-developer/answer/9866151). iPhone ids keep the familiar inch names, which Apple no longer uses.

<!-- stores:start -->

| Store | Target | Id | Needed | Accepted sizes |
| --- | --- | --- | --- | --- |
| App Store | Apple TV | `appstore-apple-tv` | required | 3840 × 2160, 1920 × 1080 |
| App Store | iPad 13″ display | `appstore-ipad-13` | required | 2064 × 2752, 2752 × 2064, 2048 × 2732, 2732 × 2048 |
| App Store | iPhone with Dynamic Island (medium display) | `appstore-iphone-6.3` | required | 1206 × 2622, 2622 × 1206, 1179 × 2556, 2556 × 1179 |
| App Store | Mac | `appstore-mac` | required | 2880 × 1800, 2560 × 1600, 1440 × 900, 1280 × 800 |
| App Store | Apple Vision Pro | `appstore-vision-pro` | required | 3840 × 2160 |
| App Store | Apple Watch | `appstore-watch` | required | 416 × 496, 422 × 514, 410 × 502, 396 × 484, 368 × 448, 312 × 390 |
| App Store | iPhone with Dynamic Island (large display) | `appstore-iphone-6.9` | recommended | 1320 × 2868, 2868 × 1320, 1290 × 2796, 2796 × 1290, 1260 × 2736, 2736 × 1260 |
| App Store | iPhone Duo (inner display) | `appstore-iphone-duo-inner` | recommended | 2007 × 2853, 2853 × 2007 |
| App Store | iPhone Duo (outer display) | `appstore-iphone-duo-outer` | recommended | 1398 × 2034, 2034 × 1398 |
| App Store | iPad 10.5″ display | `appstore-ipad-10.5` | optional | 1668 × 2224, 2224 × 1668 |
| App Store | iPad 11″ display | `appstore-ipad-11` | optional | 1668 × 2420, 2420 × 1668, 1668 × 2388, 2388 × 1668, 1640 × 2360, 2360 × 1640, 1512 × 2316, 2316 × 1512, 1488 × 2266, 2266 × 1488 |
| App Store | iPad 12.9″ display (2nd generation) | `appstore-ipad-12.9` | optional | 2048 × 2732, 2732 × 2048 |
| App Store | iPad 9.7″ display | `appstore-ipad-9.7` | optional | 1536 × 2048, 2048 × 1536, 1536 × 2008, 2048 × 1496, 768 × 1024, 1024 × 768, 768 × 1004, 1024 × 748 |
| App Store | iPhone with Home Button (3.5″ display) | `appstore-iphone-3.5` | optional | 640 × 960, 960 × 640, 640 × 920, 960 × 600 |
| App Store | iPhone with Home Button (medium display) | `appstore-iphone-4.7` | optional | 750 × 1334, 1334 × 750 |
| App Store | iPhone with Home Button (4″ display) | `appstore-iphone-4` | optional | 640 × 1136, 1136 × 640, 640 × 1096, 1136 × 600 |
| App Store | iPhone with Home Button (large display) | `appstore-iphone-5.5` | optional | 1242 × 2208, 2208 × 1242 |
| App Store | iPhone with Face ID (medium display) | `appstore-iphone-6.1` | optional | 1170 × 2532, 2532 × 1170, 1125 × 2436, 2436 × 1125, 1080 × 2340, 2340 × 1080 |
| App Store | iPhone with Face ID (large display) | `appstore-iphone-6.5` | optional | 1284 × 2778, 2778 × 1284, 1242 × 2688, 2688 × 1242 |
| Google Play | Feature graphic | `play-feature-graphic` | required | 1024 × 500 |
| Google Play | Phone | `play-phone` | required | 1080 × 1920, 1920 × 1080 (our pick from a range) |
| Google Play | Chromebook | `play-chromebook` | recommended | 1920 × 1080, 1080 × 1920 (our pick from a range) |
| Google Play | 10″ tablet | `play-tablet-10` | recommended | 1440 × 2560, 2560 × 1440 (our pick from a range) |
| Google Play | 7″ tablet | `play-tablet-7` | recommended | 1080 × 1920, 1920 × 1080 (our pick from a range) |

<!-- stores:end -->

## Why this exists

Device frames have a licensing problem. Screenshot tools either have old frames or frames whose legal status nobody is sure of.

- fastlane frameit went years without current devices, and users kept asking ([#29920](https://github.com/fastlane/fastlane/issues/29920), [#22279](https://github.com/fastlane/fastlane/discussions/22279)). It has added devices again in 2026, through frames people contribute by hand. Its maintainer called the legal boundary of where those come from ["a massive gray area"](https://github.com/fastlane/fastlane/discussions/22279#discussioncomment-16873026). Its newest frames use Apple's own artwork, under Apple's license.
- Apple's bezel license reportedly forbids embedding its Design Resources in software, so screenshot tools can't legally bundle them.

openbezels fills that gap. Every frame is generated from a spec of numbers. No Apple, Google or Samsung artwork, images, PSDs or traced vectors are in this repository.

### What these frames are

Original renderings, not official artwork. Not affiliated with Apple, Google or Samsung. Apple's App Store Marketing Guidelines ask developers to use Apple-provided bezels in marketing materials. Check the current guidelines before using these in App Store screenshots, or use the bring-your-own-bezels mode.

Device names are used only to say which device a frame is for. No logos or wordmarks are drawn. The code is MIT. The bundled Inter font is under the [SIL Open Font License](fonts/OFL.txt).

### Bring your own bezels

Download official bezels yourself, under their own license, and point openbezels at the folder:

```bash
npx openbezels frame ./screenshots --bezels ./my-bezels --finish silver
```

It finds each bezel's transparent screen, matches it to your screenshot by resolution and leaves the bezel's own pixels alone. `--device` and `--finish` match words in the file names. PNG only. Nothing is ever downloaded for you. Keep the files out of public repositories unless their license allows it.

## Moving from fastlane frameit

Keep frameit and use these frames in it:

```bash
npx openbezels export --frameit ~/.fastlane/frameit/latest
```

This writes the frames, screen masks, `offsets.json` and `version.txt` the way frameit reads them. Other devices' offsets are kept, and existing frames are only replaced with `--force`. frameit has a fixed list of devices, so this covers the ones it knows: iPhone 17, 17 Pro, 17 Pro Max and both iPhone Duo displays.

Or replace it:

| frameit | openbezels |
| --- | --- |
| `fastlane frameit` | `npx openbezels frame ./screenshots` |
| `fastlane frameit silver` | `--finish silver` |
| `Framefile.json` background, title | `openbezels.config.json` `background`, `title`, `titles` |
| `title.strings` per locale | `locales` in the config |
| Needs ImageMagick | Nothing to install |

frameit's keywords, per-screenshot padding and `.strings` files aren't supported.

## Speed

Median of 3 runs on an Apple M2 (8 cores, Node 22), 30 screenshots at 1206 × 2622. Run it yourself with `pnpm bench`.

| | Seconds |
| --- | --- |
| Frame 30 interface screenshots | 0.8 |
| With shadow and gradient | 1.2 |
| 30 noisy screenshots, 7.4 MB each | 2.4 |
| 60 App Store images with a headline | 4.5 |

## Contributing

Adding a device takes about 15 minutes: `pnpm new-device`, adjust, look, send. See [CONTRIBUTING.md](CONTRIBUTING.md). New devices on launch day are especially welcome.

Some measurements come from [screens.guide](https://screens.guide/), [ScreenCorners](https://github.com/kylebshr/ScreenCorners), [device_geometry](https://pub.dev/packages/device_geometry) and [apple-device-screen-specs](https://github.com/aryansbtloe/apple-device-screen-specs) (data under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Thank you.
