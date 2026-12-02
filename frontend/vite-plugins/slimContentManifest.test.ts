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
})
