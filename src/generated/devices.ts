// Generated from specs/devices by "pnpm gen". Do not edit.
import type { Device } from "../schema.js";

export const DEVICES: readonly Device[] = [
  {
    "id": "apple-watch-series-12-46mm",
    "displayName": "Apple Watch Series 12 46mm",
    "platform": "watchos",
    "year": 2026,
    "screen": {
      "width": 416,
      "height": 496
    },
    "body": {
      "width": 512,
      "height": 590,
      "cornerRadius": 147
    },
    "screenInset": {
      "top": 47,
      "right": 48,
      "bottom": 47,
      "left": 48
    },
    "screenCornerRadius": 100,
    "rim": 13,
    "cornerSmoothing": 0.6,
    "bezelColor": "#050506",
    "cutout": {
      "type": "none"
    },
    "buttons": [
      {
        "side": "right",
        "offset": 168,
        "length": 92,
        "protrusion": 15
      },
      {
        "side": "right",
        "offset": 322,
        "length": 112,
        "protrusion": 3
      }
    ],
    "finishes": [
      {
        "id": "black",
        "label": "Black",
        "bodyColor": "#2a2a2c",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#0e0e10"
          },
          {
            "at": 0.14,
            "color": "#2a2a2c"
          },
          {
            "at": 0.4,
            "color": "#626267"
          },
          {
            "at": 0.75,
            "color": "#38383b"
          },
          {
            "at": 1,
            "color": "#0b0b0c"
          }
        ]
      },
      {
        "id": "space-gray",
        "label": "Space Gray",
        "bodyColor": "#6b6c70",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#38393c"
          },
          {
            "at": 0.14,
            "color": "#616266"
          },
          {
            "at": 0.4,
            "color": "#98999e"
          },
          {
            "at": 0.75,
            "color": "#707175"
          },
          {
            "at": 1,
            "color": "#303134"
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
        "id": "dark-bronze",
        "label": "Dark Bronze",
        "bodyColor": "#6b5646",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#3a2c22"
          },
          {
            "at": 0.14,
            "color": "#604c3d"
          },
          {
            "at": 0.4,
            "color": "#9c8371"
          },
          {
            "at": 0.75,
            "color": "#75604f"
          },
          {
            "at": 1,
            "color": "#32251c"
          }
        ]
      },
      {
        "id": "natural",
        "label": "Natural titanium",
        "bodyColor": "#bdb5a8",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#777065"
          },
          {
            "at": 0.14,
            "color": "#a9a194"
          },
          {
            "at": 0.4,
            "color": "#ded7cb"
          },
          {
            "at": 0.75,
            "color": "#bab2a5"
          },
          {
            "at": 1,
            "color": "#6c655b"
          }
        ]
      },
      {
        "id": "radiant-gold",
        "label": "Radiant Gold titanium",
        "bodyColor": "#e0c48e",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#96793f"
          },
          {
            "at": 0.14,
            "color": "#cab078"
          },
          {
            "at": 0.4,
            "color": "#f7e2b5"
          },
          {
            "at": 0.75,
            "color": "#dcc08a"
          },
          {
            "at": 1,
            "color": "#886d37"
          }
        ]
      }
    ],
    "aliases": [
      "apple-watch",
      "apple-watch-series-12",
      "watch-series-12"
    ],
    "sources": [
      "https://www.apple.com/apple-watch-series-12/specs/",
      "https://github.com/aryansbtloe/apple-device-screen-specs"
    ],
    "checkedAt": "2026-12-01",
    "verified": false,
    "unverified": [
      {
        "field": "body.cornerRadius",
        "note": "Not published. Derived as the screen corner radius plus the border so the two curves stay concentric."
      },
      {
        "field": "screenInset",
        "note": "Totals are derived from Apple's body size (40 x 46 mm) and panel size at 326 ppi, rounded to whole pixels. An even split per axis is assumed."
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
        "note": "That it has a Digital Crown and side button is documented. Offsets and lengths were chosen by eye."
      },
      {
        "field": "screenCornerRadius",
        "note": "50 pt (100 px) from an open dataset. Apple does not publish it."
      },
      {
        "field": "finishes.colors",
        "note": "Finish names are from Apple. The hex values are original approximations."
      }
    ]
  },
  {
    "id": "galaxy-s26",
    "displayName": "Galaxy S26",
    "platform": "android",
    "year": 2026,
    "screen": {
      "width": 1080,
      "height": 2340
    },
    "body": {
      "width": 1160,
      "height": 2420,
      "cornerRadius": 145
    },
    "screenInset": {
      "top": 40,
      "right": 40,
      "bottom": 40,
      "left": 40
    },
    "screenCornerRadius": 105,
    "rim": 15,
    "cornerSmoothing": 0.4,
    "bezelColor": "#050506",
    "cutout": {
      "type": "punch-hole",
      "diameter": 62,
      "top": 42
    },
    "buttons": [
      {
        "side": "right",
        "offset": 470,
        "length": 330,
        "protrusion": 6
      },
      {
        "side": "right",
        "offset": 880,
        "length": 180,
        "protrusion": 6
      }
    ],
    "finishes": [
      {
        "id": "black",
        "label": "Black",
        "bodyColor": "#2b2c2f",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#101113"
          },
          {
            "at": 0.14,
            "color": "#2b2c2f"
          },
          {
            "at": 0.4,
            "color": "#606267"
          },
          {
            "at": 0.75,
            "color": "#393a3e"
          },
          {
            "at": 1,
            "color": "#0c0d0f"
          }
        ]
      },
      {
        "id": "white",
        "label": "White",
        "bodyColor": "#e6e6e4",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#989896"
          },
          {
            "at": 0.14,
            "color": "#d2d2d0"
          },
          {
            "at": 0.4,
            "color": "#f9f9f7"
          },
          {
            "at": 0.75,
            "color": "#e1e1df"
          },
          {
            "at": 1,
            "color": "#8c8c8a"
          }
        ]
      },
      {
        "id": "cobalt-violet",
        "label": "Cobalt Violet",
        "bodyColor": "#5a5790",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#2e2c54"
          },
          {
            "at": 0.14,
            "color": "#514e85"
          },
          {
            "at": 0.4,
            "color": "#8f8cc4"
          },
          {
            "at": 0.75,
            "color": "#625f99"
          },
          {
            "at": 1,
            "color": "#27254a"
          }
        ]
      },
      {
        "id": "sky-blue",
        "label": "Sky Blue",
        "bodyColor": "#b4c8da",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#6f8396"
          },
          {
            "at": 0.14,
            "color": "#a1b5c8"
          },
          {
            "at": 0.4,
            "color": "#dbe8f3"
          },
          {
            "at": 0.75,
            "color": "#b1c5d7"
          },
          {
            "at": 1,
            "color": "#65788a"
          }
        ]
      }
    ],
    "aliases": [
      "galaxys26",
      "samsung-galaxy-s26"
    ],
    "sources": [
      "https://www.samsung.com/uk/support/mobile-devices/what-are-the-differences-between-the-galaxy-s26-ultra-s26-plus-and-s26/",
      "https://www.samsung.com/uk/smartphones/galaxy-s26/specs/",
      "https://www.samsung.com/uk/smartphones/galaxy-s26/compare/",
      "https://www.gsmarena.com/samsung_galaxy_s26_5g-14456.php"
    ],
    "checkedAt": "2026-12-01",
    "verified": false,
    "unverified": [
      {
        "field": "body.cornerRadius",
        "note": "Not published. Derived as the screen corner radius plus the border so the two curves stay concentric."
      },
      {
        "field": "screen",
        "note": "Samsung's page says FHD+. The exact 1080 x 2340 is from GSMArena."
      },
      {
        "field": "screenCornerRadius",
        "note": "Estimated from Samsung's two diagonals, 6.3 in as a rectangle and 6.1 in with rounded corners. Those are rounded, so the true value may differ by a third or more."
      },
      {
        "field": "screenInset",
        "note": "Totals are derived from Samsung's body size (71.7 x 149.6 mm) and panel size at 411 ppi, rounded to whole pixels. An even split per axis is assumed."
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
        "note": "Samsung documents a camera hole but not its size or position. Chosen by eye."
      },
      {
        "field": "buttons",
        "note": "Not in the sources. Chosen by eye."
      },
      {
        "field": "finishes.colors",
        "note": "Finish names are from Samsung. The hex values are original approximations."
      }
    ]
  },
  {
    "id": "ipad-air-11",
    "displayName": "iPad Air 11\"",
    "platform": "ipados",
    "year": 2026,
    "screen": {
      "width": 1640,
      "height": 2360
    },
    "body": {
      "width": 1856,
      "height": 2574,
      "cornerRadius": 143
    },
    "screenInset": {
      "top": 107,
      "right": 108,
      "bottom": 107,
      "left": 108
    },
    "screenCornerRadius": 36,
    "rim": 10,
    "cornerSmoothing": 0.6,
    "bezelColor": "#050506",
    "cutout": {
      "type": "none"
    },
    "buttons": [
      {
        "side": "top",
        "offset": 1466,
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
        "id": "space-gray",
        "label": "Space Gray",
        "bodyColor": "#6b6c70",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#38393c"
          },
          {
            "at": 0.14,
            "color": "#616266"
          },
          {
            "at": 0.4,
            "color": "#98999e"
          },
          {
            "at": 0.75,
            "color": "#707175"
          },
          {
            "at": 1,
            "color": "#303134"
          }
        ]
      },
      {
        "id": "starlight",
        "label": "Starlight",
        "bodyColor": "#e3dccf",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#978f81"
          },
          {
            "at": 0.14,
            "color": "#cfc7b9"
          },
          {
            "at": 0.4,
            "color": "#f8f2e6"
          },
          {
            "at": 0.75,
            "color": "#dfd7ca"
          },
          {
            "at": 1,
            "color": "#8a8275"
          }
        ]
      },
      {
        "id": "blue",
        "label": "Blue",
        "bodyColor": "#a8bdd2",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#65798d"
          },
          {
            "at": 0.14,
            "color": "#94aabf"
          },
          {
            "at": 0.4,
            "color": "#d3e1ee"
          },
          {
            "at": 0.75,
            "color": "#a5bacf"
          },
          {
            "at": 1,
            "color": "#5b6f82"
          }
        ]
      },
      {
        "id": "purple",
        "label": "Purple",
        "bodyColor": "#c3bcd6",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#7f7894"
          },
          {
            "at": 0.14,
            "color": "#b1aac5"
          },
          {
            "at": 0.4,
            "color": "#e3ddf1"
          },
          {
            "at": 0.75,
            "color": "#c0b9d3"
          },
          {
            "at": 1,
            "color": "#746d88"
          }
        ]
      }
    ],
    "aliases": [
      "ipad-air-11-inch",
      "ipad-air-m4-11",
      "ipad-air-11-m4"
    ],
    "sources": [
      "https://www.apple.com/ipad-air/specs/",
      "https://github.com/kylebshr/ScreenCorners",
      "https://github.com/aryansbtloe/apple-device-screen-specs"
    ],
    "checkedAt": "2026-12-01",
    "verified": false,
    "unverified": [
      {
        "field": "body.cornerRadius",
        "note": "Not published. Derived as the screen corner radius plus the border so the two curves stay concentric."
      },
      {
        "field": "screenInset",
        "note": "Totals are derived from Apple's body size (178.5 x 247.6 mm) and panel size at 264 ppi, rounded to whole pixels. An even split per axis is assumed."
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
    "id": "ipad-air-13",
    "displayName": "iPad Air 13\"",
    "platform": "ipados",
    "year": 2026,
    "screen": {
      "width": 2048,
      "height": 2732
    },
    "body": {
      "width": 2234,
      "height": 2916,
      "cornerRadius": 128
    },
    "screenInset": {
      "top": 92,
      "right": 93,
      "bottom": 92,
      "left": 93
    },
    "screenCornerRadius": 36,
    "rim": 10,
    "cornerSmoothing": 0.6,
    "bezelColor": "#050506",
    "cutout": {
      "type": "none"
    },
    "buttons": [
      {
        "side": "top",
        "offset": 1844,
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
        "id": "space-gray",
        "label": "Space Gray",
        "bodyColor": "#6b6c70",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#38393c"
          },
          {
            "at": 0.14,
            "color": "#616266"
          },
          {
            "at": 0.4,
            "color": "#98999e"
          },
          {
            "at": 0.75,
            "color": "#707175"
          },
          {
            "at": 1,
            "color": "#303134"
          }
        ]
      },
      {
        "id": "starlight",
        "label": "Starlight",
        "bodyColor": "#e3dccf",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#978f81"
          },
          {
            "at": 0.14,
            "color": "#cfc7b9"
          },
          {
            "at": 0.4,
            "color": "#f8f2e6"
          },
          {
            "at": 0.75,
            "color": "#dfd7ca"
          },
          {
            "at": 1,
            "color": "#8a8275"
          }
        ]
      },
      {
        "id": "blue",
        "label": "Blue",
        "bodyColor": "#a8bdd2",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#65798d"
          },
          {
            "at": 0.14,
            "color": "#94aabf"
          },
          {
            "at": 0.4,
            "color": "#d3e1ee"
          },
          {
            "at": 0.75,
            "color": "#a5bacf"
          },
          {
            "at": 1,
            "color": "#5b6f82"
          }
        ]
      },
      {
        "id": "purple",
        "label": "Purple",
        "bodyColor": "#c3bcd6",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#7f7894"
          },
          {
            "at": 0.14,
            "color": "#b1aac5"
          },
          {
            "at": 0.4,
            "color": "#e3ddf1"
          },
          {
            "at": 0.75,
            "color": "#c0b9d3"
          },
          {
            "at": 1,
            "color": "#746d88"
          }
        ]
      }
    ],
    "aliases": [
      "ipad-air-13-inch",
      "ipad-air-m4-13",
      "ipad-air-13-m4",
      "ipad-air"
    ],
    "sources": [
      "https://www.apple.com/ipad-air/specs/",
      "https://github.com/kylebshr/ScreenCorners",
      "https://github.com/aryansbtloe/apple-device-screen-specs"
    ],
    "checkedAt": "2026-12-01",
    "verified": false,
    "unverified": [
      {
        "field": "body.cornerRadius",
        "note": "Not published. Derived as the screen corner radius plus the border so the two curves stay concentric."
      },
      {
        "field": "screenInset",
        "note": "Totals are derived from Apple's body size (214.9 x 280.6 mm) and panel size at 264 ppi, rounded to whole pixels. An even split per axis is assumed."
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
      "https://pub.dev/packages/device_geometry",
      "https://screens.guide/"
    ],
    "checkedAt": "2026-12-01",
    "verified": false,
    "unverified": [
      {
        "field": "body.cornerRadius",
        "note": "Not published. Derived as the screen corner radius plus the border so the two curves stay concentric."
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
    "id": "iphone-17-pro-max",
    "displayName": "iPhone 17 Pro Max",
    "platform": "ios",
    "year": 2025,
    "screen": {
      "width": 1320,
      "height": 2868
    },
    "body": {
      "width": 1412,
      "height": 2960,
      "cornerRadius": 232
    },
    "screenInset": {
      "top": 46,
      "right": 46,
      "bottom": 46,
      "left": 46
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
        "offset": 545,
        "length": 109,
        "protrusion": 7
      },
      {
        "side": "left",
        "offset": 763,
        "length": 207,
        "protrusion": 7
      },
      {
        "side": "left",
        "offset": 1024,
        "length": 207,
        "protrusion": 7
      },
      {
        "side": "right",
        "offset": 850,
        "length": 327,
        "protrusion": 7
      },
      {
        "side": "right",
        "offset": 1875,
        "length": 251,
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
      "iphone17promax",
      "17-pro-max"
    ],
    "sources": [
      "https://support.apple.com/en-us/125091",
      "https://screens.guide/",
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
        "field": "screenInset",
        "note": "Totals are derived from Apple's body size (78.0 x 163.4 mm) and panel size at 460 ppi, rounded to whole pixels. An even split per axis is assumed."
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
      "https://www.macrumors.com/2026/01/23/iphone-18-pro-alleged-dynamic-island-size/",
      "https://screens.guide/"
    ],
    "checkedAt": "2026-12-01",
    "verified": false,
    "unverified": [
      {
        "field": "body.cornerRadius",
        "note": "Not published. Derived as the screen corner radius plus the border so the two curves stay concentric."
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
    "id": "iphone-17",
    "displayName": "iPhone 17",
    "platform": "ios",
    "year": 2025,
    "screen": {
      "width": 1206,
      "height": 2622
    },
    "body": {
      "width": 1294,
      "height": 2710,
      "cornerRadius": 230
    },
    "screenInset": {
      "top": 44,
      "right": 44,
      "bottom": 44,
      "left": 44
    },
    "screenCornerRadius": 186,
    "rim": 18,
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
        "offset": 499,
        "length": 100,
        "protrusion": 7
      },
      {
        "side": "left",
        "offset": 698,
        "length": 190,
        "protrusion": 7
      },
      {
        "side": "left",
        "offset": 938,
        "length": 190,
        "protrusion": 7
      },
      {
        "side": "right",
        "offset": 778,
        "length": 299,
        "protrusion": 7
      },
      {
        "side": "right",
        "offset": 1716,
        "length": 229,
        "protrusion": 0
      }
    ],
    "finishes": [
      {
        "id": "black",
        "label": "Black",
        "bodyColor": "#2b2c2f",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#101113"
          },
          {
            "at": 0.14,
            "color": "#2b2c2f"
          },
          {
            "at": 0.4,
            "color": "#606267"
          },
          {
            "at": 0.75,
            "color": "#393a3e"
          },
          {
            "at": 1,
            "color": "#0c0d0f"
          }
        ]
      },
      {
        "id": "white",
        "label": "White",
        "bodyColor": "#e6e6e4",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#989896"
          },
          {
            "at": 0.14,
            "color": "#d2d2d0"
          },
          {
            "at": 0.4,
            "color": "#f9f9f7"
          },
          {
            "at": 0.75,
            "color": "#e1e1df"
          },
          {
            "at": 1,
            "color": "#8c8c8a"
          }
        ]
      },
      {
        "id": "mist-blue",
        "label": "Mist Blue",
        "bodyColor": "#a9bdd4",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#64788f"
          },
          {
            "at": 0.14,
            "color": "#95aac2"
          },
          {
            "at": 0.4,
            "color": "#d2e1f0"
          },
          {
            "at": 0.75,
            "color": "#a6bad1"
          },
          {
            "at": 1,
            "color": "#5b6e84"
          }
        ]
      },
      {
        "id": "sage",
        "label": "Sage",
        "bodyColor": "#adb99b",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#6b775a"
          },
          {
            "at": 0.14,
            "color": "#9ba888"
          },
          {
            "at": 0.4,
            "color": "#d5dfc5"
          },
          {
            "at": 0.75,
            "color": "#aab698"
          },
          {
            "at": 1,
            "color": "#616d51"
          }
        ]
      },
      {
        "id": "lavender",
        "label": "Lavender",
        "bodyColor": "#cfc2dc",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#8a7c98"
          },
          {
            "at": 0.14,
            "color": "#bdb0cb"
          },
          {
            "at": 0.4,
            "color": "#ece2f5"
          },
          {
            "at": 0.75,
            "color": "#cbbed8"
          },
          {
            "at": 1,
            "color": "#7e718c"
          }
        ]
      }
    ],
    "aliases": [
      "iphone17"
    ],
    "sources": [
      "https://www.apple.com/iphone-17/specs/",
      "https://screens.guide/",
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
        "field": "screenInset",
        "note": "Totals are derived from Apple's body size (71.5 x 149.6 mm) and panel size at 460 ppi, rounded to whole pixels. An even split per axis is assumed."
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
    "id": "iphone-18-pro-max",
    "displayName": "iPhone 18 Pro Max",
    "platform": "ios",
    "year": 2026,
    "screen": {
      "width": 1320,
      "height": 2868
    },
    "body": {
      "width": 1412,
      "height": 2960,
      "cornerRadius": 232
    },
    "screenInset": {
      "top": 46,
      "right": 46,
      "bottom": 46,
      "left": 46
    },
    "screenCornerRadius": 186,
    "rim": 21,
    "cornerSmoothing": 0.6,
    "bezelColor": "#050506",
    "cutout": {
      "type": "island",
      "width": 282,
      "height": 110,
      "top": 42
    },
    "buttons": [
      {
        "side": "left",
        "offset": 545,
        "length": 109,
        "protrusion": 7
      },
      {
        "side": "left",
        "offset": 763,
        "length": 207,
        "protrusion": 7
      },
      {
        "side": "left",
        "offset": 1024,
        "length": 207,
        "protrusion": 7
      },
      {
        "side": "right",
        "offset": 850,
        "length": 327,
        "protrusion": 7
      },
      {
        "side": "right",
        "offset": 1875,
        "length": 251,
        "protrusion": 0
      }
    ],
    "finishes": [
      {
        "id": "black",
        "label": "Black",
        "bodyColor": "#2a2a2c",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#0e0e10"
          },
          {
            "at": 0.14,
            "color": "#2a2a2c"
          },
          {
            "at": 0.4,
            "color": "#626267"
          },
          {
            "at": 0.75,
            "color": "#38383b"
          },
          {
            "at": 1,
            "color": "#0b0b0c"
          }
        ]
      },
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
        "id": "glacier",
        "label": "Glacier",
        "bodyColor": "#b9ccd8",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#718593"
          },
          {
            "at": 0.14,
            "color": "#a2b6c3"
          },
          {
            "at": 0.4,
            "color": "#dfebf2"
          },
          {
            "at": 0.75,
            "color": "#b6c9d5"
          },
          {
            "at": 1,
            "color": "#687b88"
          }
        ]
      },
      {
        "id": "burgundy",
        "label": "Burgundy",
        "bodyColor": "#6a2a38",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#38121b"
          },
          {
            "at": 0.14,
            "color": "#632634"
          },
          {
            "at": 0.4,
            "color": "#a0566a"
          },
          {
            "at": 0.75,
            "color": "#743243"
          },
          {
            "at": 1,
            "color": "#300f17"
          }
        ]
      }
    ],
    "aliases": [
      "iphone18promax",
      "18-pro-max"
    ],
    "sources": [
      "https://www.apple.com/iphone-18-pro/specs/",
      "https://screens.guide/",
      "https://www.macrumors.com/2026/01/23/iphone-18-pro-alleged-dynamic-island-size/",
      "https://9to5mac.com/2026/09/16/iphone-18-pro-review/"
    ],
    "checkedAt": "2026-12-01",
    "verified": false,
    "unverified": [
      {
        "field": "body.cornerRadius",
        "note": "Not published. Derived as the screen corner radius plus the border so the two curves stay concentric."
      },
      {
        "field": "screenInset",
        "note": "Totals are derived from Apple's body size (78.0 x 163.4 mm) and panel size at 460 ppi, rounded to whole pixels. An even split per axis is assumed."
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
        "note": "Height and top offset assumed equal to iPhone 17 Pro's. Width is that device's less 25%, the reduction 9to5Mac reported in its review. Other reports say a third. Apple publishes neither."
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
    "id": "iphone-18-pro",
    "displayName": "iPhone 18 Pro",
    "platform": "ios",
    "year": 2026,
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
      "width": 282,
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
        "id": "black",
        "label": "Black",
        "bodyColor": "#2a2a2c",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#0e0e10"
          },
          {
            "at": 0.14,
            "color": "#2a2a2c"
          },
          {
            "at": 0.4,
            "color": "#626267"
          },
          {
            "at": 0.75,
            "color": "#38383b"
          },
          {
            "at": 1,
            "color": "#0b0b0c"
          }
        ]
      },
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
        "id": "glacier",
        "label": "Glacier",
        "bodyColor": "#b9ccd8",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#718593"
          },
          {
            "at": 0.14,
            "color": "#a2b6c3"
          },
          {
            "at": 0.4,
            "color": "#dfebf2"
          },
          {
            "at": 0.75,
            "color": "#b6c9d5"
          },
          {
            "at": 1,
            "color": "#687b88"
          }
        ]
      },
      {
        "id": "burgundy",
        "label": "Burgundy",
        "bodyColor": "#6a2a38",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#38121b"
          },
          {
            "at": 0.14,
            "color": "#632634"
          },
          {
            "at": 0.4,
            "color": "#a0566a"
          },
          {
            "at": 0.75,
            "color": "#743243"
          },
          {
            "at": 1,
            "color": "#300f17"
          }
        ]
      }
    ],
    "aliases": [
      "iphone18pro",
      "18-pro"
    ],
    "sources": [
      "https://www.apple.com/iphone-18-pro/specs/",
      "https://screens.guide/",
      "https://www.macrumors.com/2026/01/23/iphone-18-pro-alleged-dynamic-island-size/",
      "https://9to5mac.com/2026/09/16/iphone-18-pro-review/"
    ],
    "checkedAt": "2026-12-01",
    "verified": false,
    "unverified": [
      {
        "field": "body.cornerRadius",
        "note": "Not published. Derived as the screen corner radius plus the border so the two curves stay concentric."
      },
      {
        "field": "screenInset",
        "note": "Totals are derived from Apple's body size (71.9 x 150.0 mm) and panel size at 460 ppi, rounded to whole pixels. An even split per axis is assumed."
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
        "note": "Height and top offset assumed equal to iPhone 17 Pro's. Width is that device's less 25%, the reduction 9to5Mac reported in its review. Other reports say a third. Apple publishes neither."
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
      "https://www.macrumors.com/2026/01/23/iphone-18-pro-alleged-dynamic-island-size/",
      "https://screens.guide/"
    ],
    "checkedAt": "2026-12-01",
    "verified": false,
    "unverified": [
      {
        "field": "body.cornerRadius",
        "note": "Not published. Derived as the screen corner radius plus the border so the two curves stay concentric."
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
    "id": "iphone-duo-inner",
    "displayName": "iPhone Duo (inner display)",
    "platform": "ios",
    "year": 2026,
    "screen": {
      "width": 2853,
      "height": 2007
    },
    "screenshotSizes": [
      {
        "width": 2670,
        "height": 1878
      }
    ],
    "body": {
      "width": 2977,
      "height": 2131,
      "cornerRadius": 227
    },
    "screenInset": {
      "top": 62,
      "right": 62,
      "bottom": 62,
      "left": 62
    },
    "screenCornerRadius": 165,
    "rim": 14,
    "cornerSmoothing": 0.6,
    "bezelColor": "#050506",
    "cutout": {
      "type": "none"
    },
    "buttons": [
      {
        "side": "top",
        "offset": 2060,
        "length": 150,
        "protrusion": 7
      },
      {
        "side": "top",
        "offset": 2250,
        "length": 150,
        "protrusion": 7
      },
      {
        "side": "right",
        "offset": 560,
        "length": 270,
        "protrusion": 7
      },
      {
        "side": "right",
        "offset": 1180,
        "length": 220,
        "protrusion": 0
      }
    ],
    "finishes": [
      {
        "id": "night-sky",
        "label": "Night Sky",
        "bodyColor": "#39465e",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#151b28"
          },
          {
            "at": 0.14,
            "color": "#39465e"
          },
          {
            "at": 0.4,
            "color": "#7f8fae"
          },
          {
            "at": 0.75,
            "color": "#46546f"
          },
          {
            "at": 1,
            "color": "#10151f"
          }
        ]
      },
      {
        "id": "star-white",
        "label": "Star White",
        "bodyColor": "#e4e2dd",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#96948f"
          },
          {
            "at": 0.14,
            "color": "#d1cfca"
          },
          {
            "at": 0.4,
            "color": "#faf8f3"
          },
          {
            "at": 0.75,
            "color": "#dfddd8"
          },
          {
            "at": 1,
            "color": "#8a8883"
          }
        ]
      }
    ],
    "aliases": [
      "iphone-duo",
      "iphone-duo-open",
      "duo-inner"
    ],
    "sources": [
      "https://www.apple.com/iphone-duo/specs/",
      "https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/",
      "https://screens.guide/",
      "https://github.com/appandflow/react-native-safe-area-context/pull/792",
      "https://www.macrumors.com/roundup/iphone-duo/"
    ],
    "checkedAt": "2026-12-01",
    "verified": false,
    "unverified": [
      {
        "field": "body.cornerRadius",
        "note": "Not published. Derived as the screen corner radius plus the border so the two curves stay concentric."
      },
      {
        "field": "screenInset",
        "note": "Totals are derived from Apple's open body size (164.6 x 117.8 mm) and panel size at 430 ppi, in the px scale of its 2853 x 2007 screenshots. An even split per axis is assumed."
      },
      {
        "field": "screenCornerRadius",
        "note": "55 pt is the radius the system lays out with. Its private display radius property reports 59."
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
        "field": "fold",
        "note": "The crease is not drawn. Antenna breaks and hinge details are left out."
      },
      {
        "field": "buttons",
        "note": "Which edges they are on is documented. Offsets and lengths are not and were chosen by eye."
      },
      {
        "field": "finishes.colors",
        "note": "Finish names are from Apple. The hex values are original approximations."
      }
    ]
  },
  {
    "id": "iphone-duo-outer",
    "displayName": "iPhone Duo (outer display)",
    "platform": "ios",
    "year": 2026,
    "screen": {
      "width": 1398,
      "height": 2034
    },
    "body": {
      "width": 1523,
      "height": 2134,
      "cornerRadius": [
        72,
        227,
        227,
        72
      ]
    },
    "screenInset": {
      "top": 50,
      "right": 50,
      "bottom": 50,
      "left": 75
    },
    "screenCornerRadius": [
      24,
      177,
      177,
      24
    ],
    "rim": 18,
    "cornerSmoothing": 0.6,
    "bezelColor": "#050506",
    "cutout": {
      "type": "punch-hole",
      "diameter": 111,
      "top": 88,
      "x": 1254.5
    },
    "buttons": [
      {
        "side": "top",
        "offset": 760,
        "length": 150,
        "protrusion": 7
      },
      {
        "side": "top",
        "offset": 950,
        "length": 150,
        "protrusion": 7
      },
      {
        "side": "right",
        "offset": 560,
        "length": 270,
        "protrusion": 7
      },
      {
        "side": "right",
        "offset": 1180,
        "length": 220,
        "protrusion": 0
      }
    ],
    "finishes": [
      {
        "id": "night-sky",
        "label": "Night Sky",
        "bodyColor": "#39465e",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#151b28"
          },
          {
            "at": 0.14,
            "color": "#39465e"
          },
          {
            "at": 0.4,
            "color": "#7f8fae"
          },
          {
            "at": 0.75,
            "color": "#46546f"
          },
          {
            "at": 1,
            "color": "#10151f"
          }
        ]
      },
      {
        "id": "star-white",
        "label": "Star White",
        "bodyColor": "#e4e2dd",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#96948f"
          },
          {
            "at": 0.14,
            "color": "#d1cfca"
          },
          {
            "at": 0.4,
            "color": "#faf8f3"
          },
          {
            "at": 0.75,
            "color": "#dfddd8"
          },
          {
            "at": 1,
            "color": "#8a8883"
          }
        ]
      }
    ],
    "aliases": [
      "iphone-duo-cover",
      "iphone-duo-closed",
      "duo-outer"
    ],
    "sources": [
      "https://www.apple.com/iphone-duo/specs/",
      "https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/",
      "https://screens.guide/",
      "https://github.com/appandflow/react-native-safe-area-context/pull/792",
      "https://www.macrumors.com/roundup/iphone-duo/"
    ],
    "checkedAt": "2026-12-01",
    "verified": false,
    "unverified": [
      {
        "field": "body.cornerRadius",
        "note": "Not published. The right corners are derived from the screen's. The hinge side was chosen by eye."
      },
      {
        "field": "screenInset",
        "note": "Totals are derived from Apple's closed body size (84.1 x 117.8 mm) and panel size at 460 ppi. The horizontal split, wider on the hinge side, is assumed."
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
        "note": "Position and size are those of the camera region the system reserves. The visible hole may be smaller."
      },
      {
        "field": "buttons",
        "note": "Which edges they are on is documented. Offsets and lengths are not and were chosen by eye."
      },
      {
        "field": "finishes.colors",
        "note": "Finish names are from Apple. The hex values are original approximations."
      }
    ]
  },
  {
    "id": "macbook-air-13",
    "displayName": "MacBook Air 13\"",
    "platform": "macos",
    "year": 2026,
    "screen": {
      "width": 2560,
      "height": 1664
    },
    "screenshotSizes": [
      {
        "width": 2940,
        "height": 1912
      }
    ],
    "body": {
      "width": 2682,
      "height": 1811,
      "cornerRadius": [
        81,
        81,
        14,
        14
      ]
    },
    "screenInset": {
      "top": 61,
      "right": 61,
      "bottom": 86,
      "left": 61
    },
    "screenCornerRadius": [
      20,
      20,
      0,
      0
    ],
    "rim": 7,
    "cornerSmoothing": 0.6,
    "bezelColor": "#050506",
    "cutout": {
      "type": "notch",
      "width": 352,
      "height": 64,
      "cornerRadius": 18
    },
    "buttons": [],
    "stand": {
      "type": "laptop",
      "width": 3138,
      "height": 57
    },
    "finishes": [
      {
        "id": "sky-blue",
        "label": "Sky Blue",
        "bodyColor": "#c3d1dc",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#7f909e"
          },
          {
            "at": 0.14,
            "color": "#b0c0cd"
          },
          {
            "at": 0.4,
            "color": "#e3edf4"
          },
          {
            "at": 0.75,
            "color": "#c0ced9"
          },
          {
            "at": 1,
            "color": "#738391"
          }
        ]
      },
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
        "id": "starlight",
        "label": "Starlight",
        "bodyColor": "#e3dccf",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#978f81"
          },
          {
            "at": 0.14,
            "color": "#cfc7b9"
          },
          {
            "at": 0.4,
            "color": "#f8f2e6"
          },
          {
            "at": 0.75,
            "color": "#dfd7ca"
          },
          {
            "at": 1,
            "color": "#8a8275"
          }
        ]
      },
      {
        "id": "midnight",
        "label": "Midnight",
        "bodyColor": "#2e3642",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#12161d"
          },
          {
            "at": 0.14,
            "color": "#2e3642"
          },
          {
            "at": 0.4,
            "color": "#616d7e"
          },
          {
            "at": 0.75,
            "color": "#39424f"
          },
          {
            "at": 1,
            "color": "#0e1217"
          }
        ]
      }
    ],
    "aliases": [
      "macbook-air",
      "macbook-air-13-inch",
      "macbook-air-m5"
    ],
    "sources": [
      "https://www.apple.com/macbook-air/specs/",
      "https://discussions.apple.com/thread/256083056"
    ],
    "checkedAt": "2026-12-01",
    "verified": false,
    "unverified": [
      {
        "field": "body.cornerRadius",
        "note": "Not published. Chosen by eye."
      },
      {
        "field": "screenCornerRadius",
        "note": "Apple states the top corners are rounded but not how much. Chosen by eye."
      },
      {
        "field": "screenInset",
        "note": "The horizontal total is derived from Apple's width (304.1 mm) and the panel at 224 ppi. Top is assumed equal to the sides and bottom was chosen by eye."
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
        "note": "The notch's size is not published. Chosen by eye."
      },
      {
        "field": "stand",
        "note": "A flat suggestion of the base, wider than the lid as seen in perspective. Not to scale."
      },
      {
        "field": "screenshotSizes",
        "note": "2940 x 1912 is the default scaled mode owners report for earlier 13-inch models. Not confirmed for this one."
      },
      {
        "field": "finishes.colors",
        "note": "Finish names are from Apple. The hex values are original approximations."
      }
    ]
  },
  {
    "id": "macbook-pro-14",
    "displayName": "MacBook Pro 14\"",
    "platform": "macos",
    "year": 2026,
    "screen": {
      "width": 3024,
      "height": 1964
    },
    "body": {
      "width": 3126,
      "height": 2101,
      "cornerRadius": [
        71,
        71,
        14,
        14
      ]
    },
    "screenInset": {
      "top": 51,
      "right": 51,
      "bottom": 86,
      "left": 51
    },
    "screenCornerRadius": [
      20,
      20,
      0,
      0
    ],
    "rim": 7,
    "cornerSmoothing": 0.6,
    "bezelColor": "#050506",
    "cutout": {
      "type": "notch",
      "width": 392,
      "height": 74,
      "cornerRadius": 18
    },
    "buttons": [],
    "stand": {
      "type": "laptop",
      "width": 3657,
      "height": 67
    },
    "finishes": [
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
      },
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
      }
    ],
    "aliases": [
      "macbook-pro",
      "macbook-pro-14-inch",
      "macbook-pro-m6"
    ],
    "sources": [
      "https://www.apple.com/macbook-pro/liquid-retina-xdr-display/specs/"
    ],
    "checkedAt": "2026-12-01",
    "verified": false,
    "unverified": [
      {
        "field": "body.cornerRadius",
        "note": "Not published. Chosen by eye."
      },
      {
        "field": "screenCornerRadius",
        "note": "Apple states the top corners are rounded but not how much. Chosen by eye."
      },
      {
        "field": "screenInset",
        "note": "The horizontal total is derived from Apple's width (312.6 mm) and the panel at 254 ppi. Top is assumed equal to the sides and bottom was chosen by eye."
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
        "note": "The notch's size is not published. Chosen by eye."
      },
      {
        "field": "stand",
        "note": "A flat suggestion of the base, wider than the lid as seen in perspective. Not to scale."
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
  },
  {
    "id": "pixel-11-pro",
    "displayName": "Pixel 11 Pro",
    "platform": "android",
    "year": 2026,
    "screen": {
      "width": 1280,
      "height": 2856
    },
    "body": {
      "width": 1400,
      "height": 2976,
      "cornerRadius": 217
    },
    "screenInset": {
      "top": 60,
      "right": 60,
      "bottom": 60,
      "left": 60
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
        "bodyColor": "#2c2d30",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#131416"
          },
          {
            "at": 0.14,
            "color": "#2c2d30"
          },
          {
            "at": 0.4,
            "color": "#55575c"
          },
          {
            "at": 0.75,
            "color": "#37383c"
          },
          {
            "at": 1,
            "color": "#0f1012"
          }
        ]
      },
      {
        "id": "fog",
        "label": "Fog",
        "bodyColor": "#cdd2d6",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#80868b"
          },
          {
            "at": 0.14,
            "color": "#b8bec3"
          },
          {
            "at": 0.4,
            "color": "#eef2f5"
          },
          {
            "at": 0.75,
            "color": "#c9ced2"
          },
          {
            "at": 1,
            "color": "#757b80"
          }
        ]
      },
      {
        "id": "canyon",
        "label": "Canyon",
        "bodyColor": "#c98a6a",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#854f35"
          },
          {
            "at": 0.14,
            "color": "#b87759"
          },
          {
            "at": 0.4,
            "color": "#eab99e"
          },
          {
            "at": 0.75,
            "color": "#c58666"
          },
          {
            "at": 1,
            "color": "#78452d"
          }
        ]
      },
      {
        "id": "olive",
        "label": "Olive",
        "bodyColor": "#80845f",
        "edgeGradient": [
          {
            "at": 0,
            "color": "#494c31"
          },
          {
            "at": 0.14,
            "color": "#72764f"
          },
          {
            "at": 0.4,
            "color": "#b3b78f"
          },
          {
            "at": 0.75,
            "color": "#7c805b"
          },
          {
            "at": 1,
            "color": "#404329"
          }
        ]
      }
    ],
    "aliases": [
      "pixel11pro",
      "google-pixel-11-pro"
    ],
    "sources": [
      "https://store.google.com/us/product/pixel_11_pro_specs?hl=en-US",
      "https://store.google.com/my/product/pixel_11_pro_specs?hl=en-GB",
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
        "note": "157 px from AOSP's device configuration for Pixel 9 Pro, which has the same panel resolution and density. Not confirmed for Pixel 11 Pro."
      },
      {
        "field": "screenInset",
        "note": "Totals are derived from Google's body size (71.9 x 152.7 mm) and panel size at 495 ppi, rounded to whole pixels. An even split per axis is assumed."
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
        "note": "98 px hole centered 102 px down, from AOSP's device configuration for Pixel 9 Pro. Not confirmed for Pixel 11 Pro."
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
