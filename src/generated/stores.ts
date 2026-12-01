// Generated from specs/stores by "pnpm gen". Do not edit.
import type { StoreTarget } from "../store/schema.js";

export const STORE_TARGETS: readonly StoreTarget[] = [
  {
    "id": "appstore-apple-tv",
    "store": "appstore",
    "folder": "appstore/apple-tv",
    "label": "Apple TV",
    "level": "required",
    "note": "Required for Apple TV apps. Never picked automatically.",
    "platforms": [
      "apple"
    ],
    "forms": [
      "tv"
    ],
    "style": "fill",
    "sizes": [
      {
        "width": 3840,
        "height": 2160
      },
      {
        "width": 1920,
        "height": 1080
      }
    ],
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 10,
    "sources": [
      "https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "appstore-ipad-13",
    "store": "appstore",
    "folder": "appstore/ipad-13",
    "label": "iPad 13\" display",
    "level": "required",
    "note": "Required if the app runs on iPad.",
    "platforms": [
      "apple"
    ],
    "forms": [
      "tablet"
    ],
    "style": "device",
    "sizes": [
      {
        "width": 2064,
        "height": 2752
      },
      {
        "width": 2752,
        "height": 2064
      },
      {
        "width": 2048,
        "height": 2732
      },
      {
        "width": 2732,
        "height": 2048
      }
    ],
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 10,
    "sources": [
      "https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "appstore-iphone-6.3",
    "store": "appstore",
    "folder": "appstore/iphone-6.3",
    "label": "iPhone with Dynamic Island (medium display)",
    "level": "required",
    "note": "At least one screenshot is required.",
    "platforms": [
      "apple"
    ],
    "forms": [
      "phone"
    ],
    "style": "device",
    "sizes": [
      {
        "width": 1206,
        "height": 2622
      },
      {
        "width": 2622,
        "height": 1206
      },
      {
        "width": 1179,
        "height": 2556
      },
      {
        "width": 2556,
        "height": 1179
      }
    ],
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 10,
    "sources": [
      "https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "appstore-mac",
    "store": "appstore",
    "folder": "appstore/mac",
    "label": "Mac",
    "level": "required",
    "note": "Required for Mac apps.",
    "platforms": [
      "apple"
    ],
    "forms": [
      "laptop",
      "desktop",
      "window"
    ],
    "style": "device",
    "sizes": [
      {
        "width": 2880,
        "height": 1800
      },
      {
        "width": 2560,
        "height": 1600
      },
      {
        "width": 1440,
        "height": 900
      },
      {
        "width": 1280,
        "height": 800
      }
    ],
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 10,
    "sources": [
      "https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "appstore-vision-pro",
    "store": "appstore",
    "folder": "appstore/vision-pro",
    "label": "Apple Vision Pro",
    "level": "required",
    "note": "Required for Apple Vision Pro apps. Never picked automatically.",
    "platforms": [
      "apple"
    ],
    "forms": [
      "vision"
    ],
    "style": "fill",
    "sizes": [
      {
        "width": 3840,
        "height": 2160
      }
    ],
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 10,
    "sources": [
      "https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "appstore-watch",
    "store": "appstore",
    "folder": "appstore/watch",
    "label": "Apple Watch",
    "level": "required",
    "note": "Required for Apple Watch apps. Use the same size in every localization.",
    "platforms": [
      "apple"
    ],
    "forms": [
      "watch"
    ],
    "style": "fill",
    "sizes": [
      {
        "width": 416,
        "height": 496
      },
      {
        "width": 422,
        "height": 514
      },
      {
        "width": 410,
        "height": 502
      },
      {
        "width": 396,
        "height": 484
      },
      {
        "width": 368,
        "height": 448
      },
      {
        "width": 312,
        "height": 390
      }
    ],
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 10,
    "sources": [
      "https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "appstore-iphone-6.9",
    "store": "appstore",
    "folder": "appstore/iphone-6.9",
    "label": "iPhone with Dynamic Island (large display)",
    "level": "recommended",
    "note": "Not required, but the sharpest source for large iPhones.",
    "platforms": [
      "apple"
    ],
    "forms": [
      "phone"
    ],
    "style": "device",
    "sizes": [
      {
        "width": 1320,
        "height": 2868
      },
      {
        "width": 2868,
        "height": 1320
      },
      {
        "width": 1290,
        "height": 2796
      },
      {
        "width": 2796,
        "height": 1290
      },
      {
        "width": 1260,
        "height": 2736
      },
      {
        "width": 2736,
        "height": 1260
      }
    ],
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 10,
    "sources": [
      "https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "appstore-iphone-duo-inner",
    "store": "appstore",
    "folder": "appstore/iphone-duo-inner",
    "label": "iPhone Duo (inner display)",
    "level": "recommended",
    "note": "Required from April 2027 for apps built with the iOS 27.1 SDK or later.",
    "platforms": [
      "apple"
    ],
    "forms": [
      "foldable-inner"
    ],
    "style": "device",
    "sizes": [
      {
        "width": 2007,
        "height": 2853
      },
      {
        "width": 2853,
        "height": 2007
      }
    ],
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 10,
    "sources": [
      "https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "appstore-iphone-duo-outer",
    "store": "appstore",
    "folder": "appstore/iphone-duo-outer",
    "label": "iPhone Duo (outer display)",
    "level": "recommended",
    "note": "Required from April 2027 for apps built with the iOS 27.1 SDK or later.",
    "platforms": [
      "apple"
    ],
    "forms": [
      "foldable-outer"
    ],
    "style": "device",
    "sizes": [
      {
        "width": 1398,
        "height": 2034
      },
      {
        "width": 2034,
        "height": 1398
      }
    ],
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 10,
    "sources": [
      "https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "appstore-ipad-10.5",
    "store": "appstore",
    "folder": "appstore/ipad-10.5",
    "label": "iPad 10.5\" display",
    "level": "optional",
    "platforms": [
      "apple"
    ],
    "forms": [
      "tablet"
    ],
    "style": "device",
    "sizes": [
      {
        "width": 1668,
        "height": 2224
      },
      {
        "width": 2224,
        "height": 1668
      }
    ],
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 10,
    "sources": [
      "https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "appstore-ipad-11",
    "store": "appstore",
    "folder": "appstore/ipad-11",
    "label": "iPad 11\" display",
    "level": "optional",
    "platforms": [
      "apple"
    ],
    "forms": [
      "tablet"
    ],
    "style": "device",
    "sizes": [
      {
        "width": 1668,
        "height": 2420
      },
      {
        "width": 2420,
        "height": 1668
      },
      {
        "width": 1668,
        "height": 2388
      },
      {
        "width": 2388,
        "height": 1668
      },
      {
        "width": 1640,
        "height": 2360
      },
      {
        "width": 2360,
        "height": 1640
      },
      {
        "width": 1512,
        "height": 2316
      },
      {
        "width": 2316,
        "height": 1512
      },
      {
        "width": 1488,
        "height": 2266
      },
      {
        "width": 2266,
        "height": 1488
      }
    ],
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 10,
    "sources": [
      "https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "appstore-ipad-12.9",
    "store": "appstore",
    "folder": "appstore/ipad-12.9",
    "label": "iPad 12.9\" display (2nd generation)",
    "level": "optional",
    "platforms": [
      "apple"
    ],
    "forms": [
      "tablet"
    ],
    "style": "device",
    "sizes": [
      {
        "width": 2048,
        "height": 2732
      },
      {
        "width": 2732,
        "height": 2048
      }
    ],
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 10,
    "sources": [
      "https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "appstore-ipad-9.7",
    "store": "appstore",
    "folder": "appstore/ipad-9.7",
    "label": "iPad 9.7\" display",
    "level": "optional",
    "platforms": [
      "apple"
    ],
    "forms": [
      "tablet"
    ],
    "style": "device",
    "sizes": [
      {
        "width": 1536,
        "height": 2048
      },
      {
        "width": 2048,
        "height": 1536
      },
      {
        "width": 1536,
        "height": 2008
      },
      {
        "width": 2048,
        "height": 1496
      },
      {
        "width": 768,
        "height": 1024
      },
      {
        "width": 1024,
        "height": 768
      },
      {
        "width": 768,
        "height": 1004
      },
      {
        "width": 1024,
        "height": 748
      }
    ],
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 10,
    "sources": [
      "https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "appstore-iphone-3.5",
    "store": "appstore",
    "folder": "appstore/iphone-3.5",
    "label": "iPhone with Home Button (3.5\" display)",
    "level": "optional",
    "platforms": [
      "apple"
    ],
    "forms": [
      "phone"
    ],
    "style": "device",
    "sizes": [
      {
        "width": 640,
        "height": 960
      },
      {
        "width": 960,
        "height": 640
      },
      {
        "width": 640,
        "height": 920
      },
      {
        "width": 960,
        "height": 600
      }
    ],
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 10,
    "sources": [
      "https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "appstore-iphone-4.7",
    "store": "appstore",
    "folder": "appstore/iphone-4.7",
    "label": "iPhone with Home Button (medium display)",
    "level": "optional",
    "platforms": [
      "apple"
    ],
    "forms": [
      "phone"
    ],
    "style": "device",
    "sizes": [
      {
        "width": 750,
        "height": 1334
      },
      {
        "width": 1334,
        "height": 750
      }
    ],
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 10,
    "sources": [
      "https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "appstore-iphone-4",
    "store": "appstore",
    "folder": "appstore/iphone-4",
    "label": "iPhone with Home Button (4\" display)",
    "level": "optional",
    "platforms": [
      "apple"
    ],
    "forms": [
      "phone"
    ],
    "style": "device",
    "sizes": [
      {
        "width": 640,
        "height": 1136
      },
      {
        "width": 1136,
        "height": 640
      },
      {
        "width": 640,
        "height": 1096
      },
      {
        "width": 1136,
        "height": 600
      }
    ],
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 10,
    "sources": [
      "https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "appstore-iphone-5.5",
    "store": "appstore",
    "folder": "appstore/iphone-5.5",
    "label": "iPhone with Home Button (large display)",
    "level": "optional",
    "platforms": [
      "apple"
    ],
    "forms": [
      "phone"
    ],
    "style": "device",
    "sizes": [
      {
        "width": 1242,
        "height": 2208
      },
      {
        "width": 2208,
        "height": 1242
      }
    ],
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 10,
    "sources": [
      "https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "appstore-iphone-6.1",
    "store": "appstore",
    "folder": "appstore/iphone-6.1",
    "label": "iPhone with Face ID (medium display)",
    "level": "optional",
    "platforms": [
      "apple"
    ],
    "forms": [
      "phone"
    ],
    "style": "device",
    "sizes": [
      {
        "width": 1170,
        "height": 2532
      },
      {
        "width": 2532,
        "height": 1170
      },
      {
        "width": 1125,
        "height": 2436
      },
      {
        "width": 2436,
        "height": 1125
      },
      {
        "width": 1080,
        "height": 2340
      },
      {
        "width": 2340,
        "height": 1080
      }
    ],
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 10,
    "sources": [
      "https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "appstore-iphone-6.5",
    "store": "appstore",
    "folder": "appstore/iphone-6.5",
    "label": "iPhone with Face ID (large display)",
    "level": "optional",
    "note": "Listed as required only when large Dynamic Island screenshots aren't provided.",
    "platforms": [
      "apple"
    ],
    "forms": [
      "phone"
    ],
    "style": "device",
    "sizes": [
      {
        "width": 1284,
        "height": 2778
      },
      {
        "width": 2778,
        "height": 1284
      },
      {
        "width": 1242,
        "height": 2688
      },
      {
        "width": 2688,
        "height": 1242
      }
    ],
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 10,
    "sources": [
      "https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "play-feature-graphic",
    "store": "play",
    "folder": "play/feature-graphic",
    "label": "Feature graphic",
    "level": "required",
    "note": "One per listing, made from the first screenshot.",
    "platforms": [
      "android"
    ],
    "forms": [
      "phone"
    ],
    "style": "frameless",
    "sizes": [
      {
        "width": 1024,
        "height": 500
      }
    ],
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 1,
    "warnings": {
      "device": "Google asks for feature graphics without device imagery."
    },
    "sources": [
      "https://support.google.com/googleplay/android-developer/answer/9866151"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "play-phone",
    "store": "play",
    "folder": "play/phone",
    "label": "Phone",
    "level": "required",
    "note": "Between 2 and 8 screenshots.",
    "platforms": [
      "android"
    ],
    "forms": [
      "phone"
    ],
    "style": "device",
    "sizes": [
      {
        "width": 1080,
        "height": 1920
      },
      {
        "width": 1920,
        "height": 1080
      }
    ],
    "chosenSize": true,
    "rules": {
      "minSide": 320,
      "maxSide": 3840,
      "aspects": [
        "9:16",
        "16:9"
      ]
    },
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxBytes": 8000000,
    "maxCount": 8,
    "sources": [
      "https://support.google.com/googleplay/android-developer/answer/9866151"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "play-chromebook",
    "store": "play",
    "folder": "play/chromebook",
    "label": "Chromebook",
    "level": "recommended",
    "note": "At least 4 to show the app on large screens.",
    "platforms": [
      "android"
    ],
    "forms": [
      "laptop",
      "desktop"
    ],
    "style": "device",
    "sizes": [
      {
        "width": 1920,
        "height": 1080
      },
      {
        "width": 1080,
        "height": 1920
      }
    ],
    "chosenSize": true,
    "rules": {
      "minSide": 1080,
      "maxSide": 7680,
      "aspects": [
        "9:16",
        "16:9"
      ]
    },
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 8,
    "warnings": {
      "title": "Google asks for tablet and Chromebook screenshots without text that isn't part of the app."
    },
    "sources": [
      "https://support.google.com/googleplay/android-developer/answer/9866151"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "play-tablet-10",
    "store": "play",
    "folder": "play/tablet-10",
    "label": "10\" tablet",
    "level": "recommended",
    "note": "At least 4 to show the app on large screens.",
    "platforms": [
      "android"
    ],
    "forms": [
      "tablet"
    ],
    "style": "device",
    "sizes": [
      {
        "width": 1440,
        "height": 2560
      },
      {
        "width": 2560,
        "height": 1440
      }
    ],
    "chosenSize": true,
    "rules": {
      "minSide": 1080,
      "maxSide": 7680,
      "aspects": [
        "9:16",
        "16:9"
      ]
    },
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 8,
    "warnings": {
      "title": "Google asks for tablet and Chromebook screenshots without text that isn't part of the app."
    },
    "sources": [
      "https://support.google.com/googleplay/android-developer/answer/9866151"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  },
  {
    "id": "play-tablet-7",
    "store": "play",
    "folder": "play/tablet-7",
    "label": "7\" tablet",
    "level": "recommended",
    "note": "At least 4 to show the app on large screens.",
    "platforms": [
      "android"
    ],
    "forms": [
      "tablet"
    ],
    "style": "device",
    "sizes": [
      {
        "width": 1080,
        "height": 1920
      },
      {
        "width": 1920,
        "height": 1080
      }
    ],
    "chosenSize": true,
    "rules": {
      "minSide": 1080,
      "maxSide": 7680,
      "aspects": [
        "9:16",
        "16:9"
      ]
    },
    "formats": [
      "png",
      "jpeg"
    ],
    "alpha": false,
    "maxCount": 8,
    "warnings": {
      "title": "Google asks for tablet and Chromebook screenshots without text that isn't part of the app."
    },
    "sources": [
      "https://support.google.com/googleplay/android-developer/answer/9866151"
    ],
    "checkedAt": "2026-12-01",
    "verified": true
  }
];
