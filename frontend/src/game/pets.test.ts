import { describe, expect, it } from "vitest"
import { fruitEffect, levelAfterAbsorbing, personalityLabel, type PetFood } from "./pets"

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
    const food: PetFood = {
      id: "fruit-vigor-small",
      name: "初級活力果實",
      intimacy: 1,
      cost: 20,
      bonus: "PhysicalDamage",
      points: 1,
    }
    expect(fruitEffect(food)).toBe("♥+1")
    expect(
      fruitEffect({ ...food, id: "fruit-vigor-medium", intimacy: 2, cost: 50, points: 2 }),
    ).toBe("♥+2")
  })
})

// 規格 pet-growth「Pet levels and the experience they need」：升下一級要 100 × 目前等級，多的留著、可以連升；到 200 經驗歸 0
describe("levelAfterAbsorbing", () => {
  it("keeps the remainder after a level", () => {
    expect(levelAfterAbsorbing({ level: 2, experience: 150, maxLevel: 200 }, 100)).toEqual({
      level: 3,
      experience: 50,
    })
  })

  it("rises several levels from one pet", () => {
    expect(levelAfterAbsorbing({ level: 1, experience: 0, maxLevel: 200 }, 1000)).toEqual({
      level: 5,
      experience: 0,
    })
  })

  it("discards the rest at level 200", () => {
    expect(levelAfterAbsorbing({ level: 199, experience: 0, maxLevel: 200 }, 50000)).toEqual({
      level: 200,
      experience: 0,
    })
  })

  // 最高等級用清單給的 maxLevel，不在前端寫死
  it("stops at the maxLevel the listing gives", () => {
    expect(levelAfterAbsorbing({ level: 19, experience: 0, maxLevel: 20 }, 50000)).toEqual({
      level: 20,
      experience: 0,
    })
  })

  it("only adds experience below the next level", () => {
    expect(levelAfterAbsorbing({ level: 5, experience: 100, maxLevel: 200 }, 299)).toEqual({
      level: 5,
      experience: 399,
    })
  })
})
