import { describe, expect, it } from "vitest"
import { fruitEffect, personalityLabel } from "./pets"

describe("personalityLabel", () => {
  it("uses the WOG personality names", () => {
    expect(personalityLabel("Aggressive")).toBe("積極")
    expect(personalityLabel("Cold")).toBe("冷酷")
    expect(personalityLabel("Ironwall")).toBe("鐵壁")
    expect(personalityLabel("Desperate")).toBe("危急")
  })
})

// 規格 companions-screen「Feeding from the fruit trough」：小果實 ♥+1、中果實 ♥+2
describe("fruitEffect", () => {
  it("fruit effect label", () => {
    const food = { id: "fruit-vigor-small", name: "初級活力果實", intimacy: 1, cost: 20 }
    expect(fruitEffect(food)).toBe("♥+1")
    expect(fruitEffect({ ...food, id: "fruit-vigor-medium", intimacy: 2, cost: 50 })).toBe("♥+2")
  })
})
