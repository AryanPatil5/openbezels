---
name: openbezels
description: Frame app screenshots in iPhone, iPad, Mac, Android, browser or window frames and export upload-ready App Store and Google Play images with the openbezels CLI. Use when the user asks to frame screenshots, add device bezels or mockups, or prepare store screenshots.
---

# Frame screenshots with openbezels

Needs Node 20 or later. Nothing to install: run `npx openbezels`.

## 1. Find the screenshots

Look in `screenshots/`, `fastlane/screenshots/`, `fastlane/metadata/android/`, or ask for the folder. Use raw captures, not images that are already framed. Locale subfolders (`en-US/`, `ja/`) are kept in the output. PNG, JPEG and WebP work.

## 2. Choose the command

| The user wants | Run |
| --- | --- |
| Framed images | `npx openbezels frame <folder> --out framed` |
| App Store and Google Play images | `npx openbezels frame <folder> --store all --out store` |
| One store | `--store appstore` or `--store play` |
| A headline | add `--title "Text"` (store images only) |
| Their own official bezels | add `--bezels <folder>` (they must supply the files) |
| No device body | add `--style frameless` |
| A website or desktop window | `--device generic-browser --url example.com`, or `--device generic-window` |
| A screen recording framed | `npx openbezels video <file.mp4> --out framed.mp4` (needs `ffmpeg` on the PATH; say so if it's missing) |

- Leave `--device` out to detect it. If the output says several devices match, ask which one, or use the one the user named: `--device iphone-17-pro`.
- Finishes differ by device. Check ids with `npx openbezels list --json` before using `--finish`.
- Check target ids with `npx openbezels stores --json` before naming one.
- `--background` takes a hex color, `"#6d8bff,#c9a7ff"`, `gradient` or `transparent`. Store images can't be transparent.
- For headlines per screenshot or locale, write `openbezels.config.json` and run `npx openbezels`. Its schema is `openbezels/config.schema.json`.

## 3. Check and report

- A non-zero exit means some images failed. Read each error, fix it and run again. Don't report success.
- Output never overwrites the screenshots. Don't delete existing output without asking.
- Tell the user the folders written, how many images each holds, and every note the CLI printed, such as skipped stores, swapped frames or store advice.

## Don't

- Don't download or bundle official bezels, or say a store has approved these frames. They are original renderings. Apple asks developers to use its own bezels in marketing, so suggest checking its current guidelines.
- Don't force `--device` on a screenshot of a different shape. Use detection or a generic frame.
