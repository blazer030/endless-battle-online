import { describe, expect, it } from "vitest"
import { slimContentManifest } from "./slimContentManifest.ts"

describe("slimContentManifest", () => {
  it("只保留 baseUrl 與每筆的 file，拿掉執行時用不到的 original、headY", () => {
    const manifest = {
      baseUrl: "https://ebo-assets.blazer030.dev",
      assets: {
        "portraits/job-6-m": {
          file: "portraits/job-6-m.3fa2c1d04e5b.webp",
          original: "portraits/job-6-m.9a8b7c6d5e4f.png",
          headY: 180,
        },
        "items/item-1": {
          file: "items/item-1.0a1b2c3d4e5f.webp",
          original: "items/item-1.1b2c3d4e5f6a.png",
        },
      },
    }

    expect(slimContentManifest(manifest)).toEqual({
      baseUrl: "https://ebo-assets.blazer030.dev",
      assets: {
        "portraits/job-6-m": { file: "portraits/job-6-m.3fa2c1d04e5b.webp" },
        "items/item-1": { file: "items/item-1.0a1b2c3d4e5f.webp" },
      },
    })
  })

  // 規格 content-assets「The built manifest keeps the sheet data」
  it("戰鬥圖保留執行時要用的格子資料", () => {
    const sprite = {
      cellWidth: 265,
      cellHeight: 241,
      columns: 5,
      frames: 5,
      anchorY: 0.9048,
      hover: 90,
      idleHeight: 160,
      frameReach: [
        [92, 96],
        [130, 120],
        [88, 104],
        [90, 98],
        [110, 118],
      ],
    }
    const file = "monster-battle-sprites/monster-1003.0a1b2c3d4e5f.webp"

    expect(
      slimContentManifest({
        baseUrl: "https://x",
        assets: { "monster-battle-sprites/monster-1003": { file, original: "o", sprite } },
      }).assets,
    ).toEqual({ "monster-battle-sprites/monster-1003": { file, sprite } })
  })
})
