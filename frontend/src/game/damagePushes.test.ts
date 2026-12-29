import { describe, expect, it } from "vitest"
import { damagePushes, damageStacks } from "./damagePushes"

// 規格 adventure-screen「Damage numbers on the same target do not overlap」
describe("damagePushes", () => {
  // 由舊到新，每組的行數 → 每組往上推的行數
  it.each([
    [[1], [0]],
    [
      [1, 1],
      [1, 0],
    ],
    [
      [2, 1],
      [2, 0],
    ],
    [
      [1, 2],
      [1, 0],
    ],
    [
      [2, 1, 2],
      [3, 1, 0],
    ],
  ])("DamagePushes_ClearsTheNewestGroup_%j", (lines, pushes) => {
    expect(damagePushes(lines.map((count) => ({ target: "monster", lines: count })))).toEqual(
      pushes,
    )
  })

  // 規格「Other targets are not pushed」
  it("DamagePushes_LeavesOtherTargetsAlone", () => {
    expect(
      damagePushes([
        { target: "monster", lines: 1 },
        { target: "hero", lines: 1 },
      ]),
    ).toEqual([0, 0])
  })
})

// 規格「The later landing is the newest」與例子「largest push on a target」
describe("damageStacks", () => {
  const group = (id: number, landsAt: number, lines = 1) => ({
    id,
    target: "monster" as const,
    lines,
    landsAt,
  })

  it("DamageStacks_LaterLandingIsTheNewest_WhateverTheOrderOfArrival", () => {
    const { pushes } = damageStacks([group(1, 400), group(2, 300)])

    expect(pushes.get(1)).toBe(0)
    expect(pushes.get(2)).toBe(1)
  })

  it.each([
    [[1], 0],
    [[1, 1], 1],
    [[2, 1, 2], 3],
  ])("DamageStacks_LargestPushOnTheMonster_%j", (lines, largest) => {
    const { largestPush } = damageStacks(lines.map((count, index) => group(index, index, count)))

    expect(largestPush).toEqual({ hero: 0, monster: largest, pet: 0 })
  })
})
