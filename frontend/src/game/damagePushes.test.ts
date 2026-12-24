import { describe, expect, it } from "vitest"
import { damagePushes } from "./damagePushes"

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
