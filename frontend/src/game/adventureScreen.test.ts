import { describe, expect, it } from "vitest"
import { adventureLayout, adventureRevealOrigin } from "./adventureScreen"

describe("adventureRevealOrigin", () => {
  it.each([
    [624, { x: 300, y: 510 }],
    [700, { x: 300, y: 586 }],
    [780, { x: 300, y: 666 }],
  ])("opens from the town gate button at height %i", (height, origin) => {
    expect(adventureRevealOrigin(height)).toEqual(origin)
  })
})

describe("adventureLayout", () => {
  it.each([
    [624, { logHeight: 160, statusTop: 310, stageHeight: 334, groundLine: 294 }],
    [700, { logHeight: 189, statusTop: 357, stageHeight: 381, groundLine: 341 }],
    [780, { logHeight: 220, statusTop: 406, stageHeight: 430, groundLine: 390 }],
  ])("stretches with the stage height %i", (height, layout) => {
    expect(adventureLayout(height)).toEqual(layout)
  })
})
