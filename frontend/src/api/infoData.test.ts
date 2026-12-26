import { expect, test, vi } from "vitest"
import { createApiClient } from "./client"
import type { InfoJobDto } from "./infoData"
import { ParseError } from "./parse"

const weights = (overrides: Partial<InfoJobDto["damage"]["physicalWeights"]> = {}) => ({
  strength: 0,
  intelligence: 0,
  agility: 0,
  spirit: 0,
  ...overrides,
})

const knightDto: InfoJobDto = {
  id: "job-11",
  name: "騎士",
  tier: 2,
  statRequirements: [{ stat: "strength", minimum: 60 }],
  proficiencyRequirements: [{ jobId: "job-6", name: "戰士", level: 3 }],
  mainStat: "strength",
  growth: {
    strength: { minimum: 1, maximum: 3 },
    intelligence: { minimum: 0, maximum: 1 },
    agility: { minimum: 0, maximum: 1 },
    spirit: { minimum: 1, maximum: 1 },
    maxHealthPoints: { minimum: 40, maximum: 60 },
    maxManaPoints: { minimum: 2, maximum: 4 },
  },
  startingHealthPoints: null,
  startingManaPoints: null,
  bonuses: [{ target: "Strength", kind: "Percent", value: 10 }],
  damage: {
    physicalWeights: weights({ strength: 1.2 }),
    magicWeights: weights(),
    stability: 75,
    normalAttack: "Physical",
  },
  combatWeights: {
    hit: weights({ agility: 1 }),
    evasion: weights(),
    physicalCritical: weights(),
    magicCritical: weights(),
    physicalCriticalResistance: weights(),
    magicCriticalResistance: weights(),
    magicResistance: weights(),
    statusResistance: weights(),
    physicalArmor: weights({ strength: 0.2 }),
    magicArmor: weights(),
  },
  criticalDamage: { physical: 150, magic: 130 },
  proficiencyLevelCosts: [100, 200, 400, 800, 1600],
  proficiencyLevelBonuses: [{ level: 5, target: "Hit", kind: "Flat", value: 10 }],
  skills: [
    {
      id: "skill-9",
      name: "守勢",
      type: "Passive",
      description: "站穩腳步。",
      icon: null,
      maxLevel: 1,
      mastery: true,
      levels: [{ level: 1, money: 0, rows: [{ kind: "Trigger", text: "常駐" }] }],
    },
  ],
}

const respondWith = (body: unknown) => {
  const fetch = vi.fn<typeof globalThis.fetch>(async () => Response.json(body))
  return { fetch, api: createApiClient({ fetch, onUnauthorized: () => {} }) }
}

test("getInfoJobs_ConvertsTheResponse", async () => {
  const { fetch, api } = respondWith([knightDto])

  const [knight] = await api.getInfoJobs()

  expect(String(fetch.mock.calls[0][0])).toBe("/api/public/info/jobs")
  expect(knight).toMatchObject({
    id: "job-11",
    tier: 2,
    proficiencyRequirements: [{ jobId: "job-6", name: "戰士", level: 3 }],
    maxHealthPointsGrowth: { minimum: 40, maximum: 60 },
    startingHealthPoints: null,
    damage: { stability: 75, normalAttack: "Physical", physicalWeights: { strength: 1.2 } },
    combatWeights: { physicalArmor: { strength: 0.2 } },
    criticalDamage: { physical: 150, magic: 130 },
    proficiencyLevelCosts: [100, 200, 400, 800, 1600],
    proficiencyLevelBonuses: [{ level: 5, target: "Hit", kind: "Flat", value: 10 }],
    skills: [{ id: "skill-9", slotType: "Passive", mastery: true, levels: [{ money: 0 }] }],
  })
})

test("getInfoJobs_RejectsAnUnknownNormalAttack", async () => {
  const { api } = respondWith([
    { ...knightDto, damage: { ...knightDto.damage, normalAttack: "Thrown" } },
  ])

  const error = await api.getInfoJobs().catch((reason: unknown) => reason)

  expect(error).toBeInstanceOf(ParseError)
  expect((error as ParseError).path).toBe("jobs[0].damage.normalAttack")
})

// 每級的列是用等級當索引取的，級數對不上就不能用
test("getInfoJobs_RejectsASkillWhoseLevelsDoNotMatchItsMaximum", async () => {
  const [skill] = knightDto.skills
  const { api } = respondWith([{ ...knightDto, skills: [{ ...skill, maxLevel: 2 }] }])

  const error = await api.getInfoJobs().catch((reason: unknown) => reason)

  expect((error as ParseError).path).toBe("jobs[0].skills[0].levels")
})
