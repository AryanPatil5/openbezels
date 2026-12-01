// Generated from specs/devices by "pnpm gen". Do not edit.
import type { Device } from "../schema.js";

export const DEVICES: readonly Device[] = [
  {
    "id": "ipad-pro-13",
    "displayName": "iPad Pro 13\"",
    "platform": "ipados",
    "year": 2025,
    "screen": {
      "width": 2064,
      "height": 2752
    },
    "body": {
      "width": 2240,
      "height": 2926,
      "cornerRadius": 147
    },
    "screenInset": {
      "top": 87,
      "right": 88,
      "bottom": 87,
      "left": 88
    },
    "screenCornerRadius": 60,
    "rim": 10,
    "cornerSmoothing": 0.6,
    "bezelColor": "#050506",
    "cutout": {
      "type": "none"
    },
    "buttons": [
      {
        "side": "top",
        "offset": 1850,
        "length": 150,
        "protrusion": 5
      },
      {
        "side": "right",
        "offset": 196,
        "length": 122,
        "protrusion": 5
      },
      {
        "side": "right",
        "offset": 346,
        "length": 122,
        "protrusion": 5
      }
    ],
    "finishes": [
      {
        "id": "silver",
        "label": "Silver",
        "bodyColor": "#d8d9db",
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
            "color": "#7c7e82"
          }
        ]
      },
      {
        "id": "space-black",
        "label": "Space Black",
        "bodyColor": "#2e2e31",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#121214"
          },
          {
            "at": 0.14,
            "color": "#2e2e31"
          },
          {
            "at": 0.4,
            "color": "#5f5f65"
          },
          {
            "at": 0.75,
            "color": "#38383c"
          },
          {
            "at": 1,
            "color": "#0d0d0f"
          }
        ]
      }
    ],
    "aliases": [
      "ipad-pro-13-inch",
      "ipad-pro-m5-13",
      "ipad-pro-13-m5"
    ],
    "sources": [
      "https://www.apple.com/ipad-pro/specs/",
      "https://pub.dev/packages/device_geometry"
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
        "note": "30 pt (60 px) from the device_geometry package. Apple does not publish it."
      },
      {
        "field": "screenInset",
        "note": "Totals are derived from Apple's body size (215.5 x 281.6 mm) and panel size at 264 ppi, rounded to whole pixels. An even split per axis is assumed."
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
        "field": "buttons",
        "note": "Apple documents which edges they are on. Offsets and lengths are not published and were chosen by eye."
      },
      {
        "field": "finishes.colors",
        "note": "Finish names are from Apple. The hex values are original approximations."
      }
    ]
  },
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
  },
  {
    "id": "iphone-air",
    "displayName": "iPhone Air",
    "platform": "ios",
    "year": 2025,
    "screen": {
      "width": 1260,
      "height": 2736
    },
    "body": {
      "width": 1352,
      "height": 2828,
      "cornerRadius": 232
    },
    "screenInset": {
      "top": 46,
      "right": 46,
      "bottom": 46,
      "left": 46
    },
    "screenCornerRadius": 186,
    "rim": 17,
    "cornerSmoothing": 0.6,
    "bezelColor": "#050506",
    "cutout": {
      "type": "island",
      "width": 376,
      "height": 110,
      "top": 60
    },
    "buttons": [
      {
        "side": "left",
        "offset": 520,
        "length": 102,
        "protrusion": 7
      },
      {
        "side": "left",
        "offset": 726,
        "length": 196,
        "protrusion": 7
      },
      {
        "side": "left",
        "offset": 974,
        "length": 196,
        "protrusion": 7
      },
      {
        "side": "right",
        "offset": 812,
        "length": 312,
        "protrusion": 7
      },
      {
        "side": "right",
        "offset": 1792,
        "length": 232,
        "protrusion": 0
      }
    ],
    "finishes": [
      {
        "id": "space-black",
        "label": "Space Black",
        "bodyColor": "#2c2c2f",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#0f0f11"
          },
          {
            "at": 0.14,
            "color": "#2c2c2f"
          },
          {
            "at": 0.4,
            "color": "#6a6a70"
          },
          {
            "at": 0.75,
            "color": "#3a3a3e"
          },
          {
            "at": 1,
            "color": "#0c0c0e"
          }
        ]
      },
      {
        "id": "cloud-white",
        "label": "Cloud White",
        "bodyColor": "#e9e8e4",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#9b9a96"
          },
          {
            "at": 0.14,
            "color": "#d6d5d1"
          },
          {
            "at": 0.4,
            "color": "#fbfaf7"
          },
          {
            "at": 0.75,
            "color": "#e4e2dd"
          },
          {
            "at": 1,
            "color": "#8f8d88"
          }
        ]
      },
      {
        "id": "light-gold",
        "label": "Light Gold",
        "bodyColor": "#e2d1ae",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#9a8761"
          },
          {
            "at": 0.14,
            "color": "#cbb88f"
          },
          {
            "at": 0.4,
            "color": "#f6e9cd"
          },
          {
            "at": 0.75,
            "color": "#dccaa5"
          },
          {
            "at": 1,
            "color": "#8b7954"
          }
        ]
      },
      {
        "id": "sky-blue",
        "label": "Sky Blue",
        "bodyColor": "#c5d5e2",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#7d8fa0"
          },
          {
            "at": 0.14,
            "color": "#adc0d0"
          },
          {
            "at": 0.4,
            "color": "#e8f1f8"
          },
          {
            "at": 0.75,
            "color": "#bfd0de"
          },
          {
            "at": 1,
            "color": "#718394"
          }
        ]
      }
    ],
    "aliases": [
      "iphoneair",
      "air"
    ],
    "sources": [
      "https://www.apple.com/iphone-air/specs/",
      "https://github.com/kylebshr/ScreenCorners",
      "https://useyourloaf.com/blog/iphone-17-screen-sizes/",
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
        "note": "Totals are derived from Apple's body size (74.7 x 156.2 mm) and panel size at 460 ppi, rounded to whole pixels. An even split per axis is assumed."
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
        "note": "Size assumed equal to iPhone 17 Pro's, whose width is from a press report. Top offset is that device's plus the 6 pt difference in safe area."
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
  },
  {
    "id": "pixel-10-pro",
    "displayName": "Pixel 10 Pro",
    "platform": "android",
    "year": 2025,
    "screen": {
      "width": 1280,
      "height": 2856
    },
    "body": {
      "width": 1402,
      "height": 2978,
      "cornerRadius": 218
    },
    "screenInset": {
      "top": 61,
      "right": 61,
      "bottom": 61,
      "left": 61
    },
    "screenCornerRadius": 157,
    "rim": 26,
    "cornerSmoothing": 0.4,
    "bezelColor": "#050506",
    "cutout": {
      "type": "punch-hole",
      "diameter": 98,
      "top": 53
    },
    "buttons": [
      {
        "side": "right",
        "offset": 700,
        "length": 214,
        "protrusion": 8
      },
      {
        "side": "right",
        "offset": 1030,
        "length": 470,
        "protrusion": 8
      }
    ],
    "finishes": [
      {
        "id": "obsidian",
        "label": "Obsidian",
        "bodyColor": "#27282b",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#0b0b0d"
          },
          {
            "at": 0.14,
            "color": "#27282b"
          },
          {
            "at": 0.4,
            "color": "#6d6f75"
          },
          {
            "at": 0.75,
            "color": "#35363a"
          },
          {
            "at": 1,
            "color": "#08080a"
          }
        ]
      },
      {
        "id": "porcelain",
        "label": "Porcelain",
        "bodyColor": "#dedbd4",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#8d8a84"
          },
          {
            "at": 0.14,
            "color": "#c6c3bc"
          },
          {
            "at": 0.4,
            "color": "#faf8f4"
          },
          {
            "at": 0.75,
            "color": "#dbd8d1"
          },
          {
            "at": 1,
            "color": "#7f7c76"
          }
        ]
      },
      {
        "id": "moonstone",
        "label": "Moonstone",
        "bodyColor": "#667180",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#343c48"
          },
          {
            "at": 0.14,
            "color": "#566170"
          },
          {
            "at": 0.4,
            "color": "#a3afbe"
          },
          {
            "at": 0.75,
            "color": "#6a7685"
          },
          {
            "at": 1,
            "color": "#2c333e"
          }
        ]
      },
      {
        "id": "jade",
        "label": "Jade",
        "bodyColor": "#d8ceab",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#8d825a"
          },
          {
            "at": 0.14,
            "color": "#beb389"
          },
          {
            "at": 0.4,
            "color": "#f6efd6"
          },
          {
            "at": 0.75,
            "color": "#d6cba6"
          },
          {
            "at": 1,
            "color": "#7d734e"
          }
        ]
      }
    ],
    "aliases": [
      "pixel10pro",
      "google-pixel-10-pro"
    ],
    "sources": [
      "https://store.google.com/my/product/pixel_10_pro_specs?hl=en-GB",
      "https://store.google.com/us/product/pixel_10_pro_specs?hl=en-US",
      "https://android.googlesource.com/device/google/caimito/+/refs/heads/main/caiman/overlay/frameworks/base/core/res/res/values/"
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
        "note": "157 px from AOSP's device configuration for Pixel 9 Pro, which has the same 1280 x 2856 panel at 495 ppi. Not confirmed for Pixel 10 Pro."
      },
      {
        "field": "screenInset",
        "note": "Totals are derived from Google's body size (72 x 152.8 mm) and panel size at 495 ppi, rounded to whole pixels. An even split per axis is assumed."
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
        "note": "98 px hole centered 102 px down, from AOSP's device configuration for Pixel 9 Pro. Not confirmed for Pixel 10 Pro."
      },
      {
        "field": "buttons",
        "note": "That it has power and volume buttons is documented. Side, offsets and lengths are not in the sources and were chosen by eye."
      },
      {
        "field": "finishes.colors",
        "note": "Finish names are from Google. The hex values are original approximations."
      }
    ]
  }
];
