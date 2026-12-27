import { describe, expect, it } from "vitest"
import { forgeRevealOrigin } from "./forgeScreen"

describe("forgeRevealOrigin", () => {
  it.each([
    [624, 289.9, 378.0],
    [700, 301.5, 421.8],
    [780, 313.7, 467.8],
  ])("舞台高 %i 的圓心在市集的鐵舖招牌", (stageHeight, x, y) => {
    const origin = forgeRevealOrigin(stageHeight)

    expect(origin.x).toBeCloseTo(x, 1)
    expect(origin.y).toBeCloseTo(y, 1)
  })
})
