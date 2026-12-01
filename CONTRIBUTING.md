# Contributing

The most useful thing you can add is a new device, ideally on the day it launches. It takes about 15 minutes.

## The one hard rule

No Apple, Google or Samsung artwork may enter this repository: no images, PSDs, design-kit files, product photos, traced vectors or numbers measured from official bezel files. Frames are drawn from published numbers and from your own eye.

## Add a device

You need Node 22 or later and pnpm.

```bash
git clone https://github.com/AryanPatil5/openbezels.git
cd openbezels
pnpm install
```

**1. Find the numbers (5 minutes).** From the maker's own spec page, take the screen resolution, pixel density, body width and height in mm, and the finish names. Keep the links.

**2. Scaffold the spec (1 minute).**

```bash
pnpm new-device --name "Example Phone 2" --platform android --year 2026 \
  --screen 1080x2400 --ppi 420 --body 71.5x155.0 --cutout punch-hole \
  --finish "Black:#222326" --finish "Sand:#d8cbb4" \
  --source https://example.com/specs
```

It works out the borders and writes `specs/devices/example-phone-2.json`. Platforms are `ios`, `ipados`, `macos`, `watchos` and `android`.

**3. Adjust it (6 minutes).** Every length is in native screen pixels.

| Field | What to do |
| --- | --- |
| `screenCornerRadius` | Use a sourced number if there is one. Otherwise match it by eye and keep it flagged. |
| `cutout` | Set its size and place. |
| `buttons` | Add each one: `side`, `offset` from the top (or left), `length`, and `protrusion` (0 is flush). |
| `rim` | Width of the metal edge you can see from the front. |
| `finishes` | Adjust the edge colors. The first finish is the default. |
| `aliases` | Other names people will type. |

Anything no source backs goes in `unverified`, with how you chose it. A guess that says so is welcome. A made-up number is not. `verified` is true only when that list is empty.

**4. Look at it (3 minutes).**

```bash
pnpm gen && pnpm preview example-phone-2
```

Open the pictures in `previews/`. Check the corners at full size, the cutout, every finish and the turned view.

**5. Check and send it.**

```bash
pnpm check:specs && pnpm lint && pnpm typecheck && pnpm test
pnpm exec playwright install chromium && pnpm test:e2e --update-snapshots
```

Unit and visual snapshots for your device are created on the first run. Commit those, the spec and `src/generated/`. If another device's snapshot changed, something is wrong. Then open a pull request.

## Store sizes

`specs/stores/*.json` holds every store target. Copy numbers only from [Apple's screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/) and [Google's preview asset rules](https://support.google.com/googleplay/android-developer/answer/9866151), and update `checkedAt`.

## Code

- `src/core.ts` and everything it imports stay free of Node and DOM APIs. A test checks this.
- The drawing code lives in `src/render`. A change there changes every device, so look at `previews/contact-sheet.png` (`pnpm preview`) before and after.
- Add a test with each fix.
