import { describe, expect, it } from "vitest"
import { allocatedStats } from "./stats"

describe("allocatedStats", () => {
  it("allocatedStats_AddsStartingBonusToEachAllocatedStat", () => {
    const stats = allocatedStats({ strength: 4, intelligence: 1, life: 3, agility: 2 })

    expect(stats).toEqual({ strength: 14, intelligence: 11, life: 13, agility: 12 })
  })
})
