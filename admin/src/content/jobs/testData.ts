import type { JobDto } from "./JobConverter"

const range = (minimum: number, maximum: number) => ({ minimum, maximum })

export const jobDto = (overrides: Partial<JobDto> = {}): JobDto => ({
  id: "job-6",
  name: "戰士",
  tier: 1,
  parentJobId: null,
  proficiencyLevelCosts: [4000, 6000, 9000, 13000, 18000],
  proficiencyRequirements: [],
  proficiencyLevelBonuses: Array.from({ length: 5 }, () => ({
    target: "Strength" as const,
    kind: "Flat" as const,
    value: 10,
  })),
  masterySkillId: null,
  statRequirements: [],
  mainStat: "Strength",
  growth: {
    strength: range(1, 3),
    intelligence: range(0, 1),
    agility: range(0, 1),
    spirit: range(1, 1),
    maxHealthPoints: range(40, 60),
    maxManaPoints: range(2, 4),
  },
  startingHealthPoints: 350,
  startingManaPoints: 60,
  damage: {
    weights: { strength: 1.2, intelligence: 0, agility: 0.4, spirit: 0 },
    physicalMultiplier: 1,
    magicMultiplier: 0,
    stability: 75,
  },
  bonuses: [],
  ...overrides,
})

export const jobs = [
  jobDto(),
  jobDto({
    id: "job-7",
    name: "術士",
    bonuses: [
      { target: "Intelligence", kind: "Percent", value: 15 },
      { target: "Spirit", kind: "Percent", value: -10 },
    ],
  }),
  jobDto({
    id: "job-10",
    name: "狂戰士",
    tier: 2,
    parentJobId: "job-6",
    proficiencyRequirements: [{ jobId: "job-6", level: 3 }],
    startingHealthPoints: null,
    startingManaPoints: null,
  }),
]
