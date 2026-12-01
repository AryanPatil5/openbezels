// Generated from specs/devices by "pnpm gen". Do not edit.
import type { Device } from "../schema.js";

export const DEVICES: readonly Device[] = [
  {
    "id": "iphone-17-pro",
    "displayName": "iPhone 17 Pro",
    "platform": "ios",
    "year": 2025,
    "screen": {
      "width": 1206,
      "height": 2622
    },
    "body": {
      "width": 1302,
      "height": 2716,
      "cornerRadius": 233
    },
    "screenInset": {
      "top": 47,
      "right": 48,
      "bottom": 47,
      "left": 48
    },
    "screenCornerRadius": 186,
    "rim": 21,
    "cornerSmoothing": 0.6,
    "bezelColor": "#050506",
    "cutout": {
      "type": "island",
      "width": 376,
      "height": 110,
      "top": 42
    },
    "buttons": [
      {
        "side": "left",
        "offset": 500,
        "length": 100,
        "protrusion": 7
      },
      {
        "side": "left",
        "offset": 700,
        "length": 190,
        "protrusion": 7
      },
      {
        "side": "left",
        "offset": 940,
        "length": 190,
        "protrusion": 7
      },
      {
        "side": "right",
        "offset": 780,
        "length": 300,
        "protrusion": 7
      },
      {
        "side": "right",
        "offset": 1720,
        "length": 230,
        "protrusion": 0
      }
    ],
    "finishes": [
      {
        "id": "silver",
        "label": "Silver",
        "bodyColor": "#d9dadc",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#8f9195"
          },
          {
            "at": 0.14,
            "color": "#c9cacd"
          },
          {
            "at": 0.4,
            "color": "#f1f1f2"
          },
          {
            "at": 0.75,
            "color": "#dcdddf"
          },
          {
            "at": 1,
            "color": "#86888c"
          }
        ]
      },
      {
        "id": "cosmic-orange",
        "label": "Cosmic Orange",
        "bodyColor": "#d9743a",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#9c4a1c"
          },
          {
            "at": 0.14,
            "color": "#cc6a32"
          },
          {
            "at": 0.4,
            "color": "#f09a64"
          },
          {
            "at": 0.75,
            "color": "#dd7a41"
          },
          {
            "at": 1,
            "color": "#8a4018"
          }
        ]
      },
      {
        "id": "deep-blue",
        "label": "Deep Blue",
        "bodyColor": "#37415a",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#1c2233"
          },
          {
            "at": 0.14,
            "color": "#333d56"
          },
          {
            "at": 0.4,
            "color": "#5f6c8c"
          },
          {
            "at": 0.75,
            "color": "#424d69"
          },
          {
            "at": 1,
            "color": "#171c2a"
          }
        ]
      }
    ],
    "aliases": [
      "iphone17pro",
      "17-pro"
    ],
    "sources": [
      "https://support.apple.com/en-us/125090",
      "https://github.com/kylebshr/ScreenCorners",
      "https://www.macrumors.com/2026/01/23/iphone-18-pro-alleged-dynamic-island-size/"
    ],
    "checkedAt": "2026-12-01",
    "verified": false,
    "unverified": [
      {
        "field": "body.cornerRadius",
        "note": "Not published. Derived as the screen corner radius plus the border so the two curves stay concentric."
      },
      {
        "field": "screenCornerRadius",
        "note": "62 pt (186 px) as reported by the device and collected by ScreenCorners. Apple does not publish it."
      },
      {
        "field": "screenInset",
        "note": "Totals are derived from Apple's body size (71.9 x 150.0 mm) and panel size at 460 ppi. An even split per axis is assumed."
      },
      {
        "field": "rim",
        "note": "Not published. The split between metal edge and black border was chosen by eye."
      },
      {
        "field": "cornerSmoothing",
        "note": "Not published. Chosen by eye."
      },
      {
        "field": "cutout",
        "note": "Width from a press report of 20.76 mm. Height and top offset are not published and were chosen by eye."
      },
      {
        "field": "buttons",
        "note": "Which buttons exist is documented. Offsets and lengths are not and were chosen by eye."
      },
      {
        "field": "finishes.colors",
        "note": "Finish names are from Apple. The hex values are original approximations."
      }
    ]
  }
];
