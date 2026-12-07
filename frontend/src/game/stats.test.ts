import { describe, expect, it } from "vitest"
import { baseStatsFromAllocation } from "./stats"

describe("baseStatsFromAllocation", () => {
  it("baseStatsFromAllocation_AddsStartingBonusAndKeepsUnallocatedAtTen", () => {
    const base = baseStatsFromAllocation({ strength: 4, intelligence: 1, life: 3, agility: 2 })

    expect(base).toEqual({
      strength: 14,
      intelligence: 11,
      life: 13,
      vitality: 10,
      agility: 12,
      charisma: 10,
      faith: 10,
    })
  })
})
