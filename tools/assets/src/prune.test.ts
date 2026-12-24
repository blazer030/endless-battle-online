import { describe, expect, it } from "vitest"
import type { Manifest } from "./manifest.ts"
import { unreferencedObjects } from "./prune.ts"
import type { StoredObject } from "./storage.ts"

const stored = (key: string): StoredObject => ({
  key,
  bytes: 1_000,
  lastModified: new Date("2026-12-01T00:00:00Z"),
})

const manifest: Manifest = {
  baseUrl: "https://ebo-assets.blazer030.dev",
  assets: {
    "items/item-1": { file: "items/item-1.bbbbbbbbbbbb.webp", original: "items/item-1.cc.png" },
  },
}

describe("unreferencedObjects", () => {
  it("清單沒指到的是候選，清單指到的不是", () => {
    const objects = [
      stored("items/item-1.aaaaaaaaaaaa.webp"),
      stored("items/item-1.bbbbbbbbbbbb.webp"),
    ]

    expect(unreferencedObjects(objects, manifest).map(({ key }) => key)).toEqual([
      "items/item-1.aaaaaaaaaaaa.webp",
    ])
  })
})
