import { expect, it } from "vitest"
import genericFar from "../assets/adventure/march-generic-far.webp"
import genericGround from "../assets/adventure/march-generic-ground.webp"
import genericMid from "../assets/adventure/march-generic-mid.webp"
import { createMarchLayers, genericMarchLayers } from "./marchLayers"

const entry = (key: string) => ({ file: `march-backgrounds/${key}.0a1b2c3d4e5f.webp` })
const layersOf = createMarchLayers({
  baseUrl: "https://assets.test",
  assets: Object.fromEntries(
    ["1-far", "1-mid", "1-ground", "7-far", "7-mid", "7-ground", "9-far", "9-mid"].map((key) => [
      `march-backgrounds/${key}`,
      entry(key),
    ]),
  ),
})
const own = (placeId: number) => ({
  far: `https://assets.test/${entry(`${placeId}-far`).file}`,
  mid: `https://assets.test/${entry(`${placeId}-mid`).file}`,
  ground: `https://assets.test/${entry(`${placeId}-ground`).file}`,
})

// 規格 adventure-screen「Which layers a place uses」
it.each([
  [1, own(1)],
  [7, own(7)],
  [9, genericMarchLayers],
  [21, genericMarchLayers],
])("地點 %i 的三層背景", (placeId, layers) => {
  expect(layersOf(placeId)).toEqual(layers)
})

it("通用的三層跟著程式一起在", () => {
  expect(genericMarchLayers).toEqual({ far: genericFar, mid: genericMid, ground: genericGround })
})
