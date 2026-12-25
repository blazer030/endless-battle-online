import type { JobDto } from "./JobConverter"

const range = (minimum: number, maximum: number) => ({ minimum, maximum })

export const jobDto = (overrides: Partial<JobDto> = {}): JobDto => ({
  id: "job-6",
  name: "戰士",
  tier: 1,
  parentJobId: null,
  proficiencyLevelCosts: [4000, 6000, 9000, 13000, 18000],
  proficiencyRequirements: [],
  proficiencyLevelBonuses: Array.from({ length: 5 }, (_, index) => ({
    level: index + 1,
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
    physicalWeights: { strength: 1.2, intelligence: 0, agility: 0.4, spirit: 0 },
    magicWeights: { strength: 0, intelligence: 0.6, agility: 0, spirit: 0.2 },
    stability: 75,
    normalAttack: "Physical",
  },
  combatWeights: {
    hit: { strength: 0, intelligence: 0, agility: 1, spirit: 0 },
    evasion: { strength: 0, intelligence: 0, agility: 1, spirit: 0 },
    physicalCritical: { strength: 0.3, intelligence: 0, agility: 0.7, spirit: 0 },
    magicCritical: { strength: 0, intelligence: 0, agility: 0, spirit: 1 },
    physicalCriticalResistance: { strength: 0.3, intelligence: 0, agility: 0.7, spirit: 0 },
    magicCriticalResistance: { strength: 0, intelligence: 0, agility: 0, spirit: 1 },
    magicResistance: { strength: 0, intelligence: 0, agility: 0, spirit: 1 },
    statusResistance: { strength: 0, intelligence: 0, agility: 0, spirit: 1 },
    physicalArmor: { strength: 0.2, intelligence: 0, agility: 0, spirit: 0 },
    magicArmor: { strength: 0, intelligence: 0, agility: 0, spirit: 0.1 },
  },
  criticalDamage: { physical: 150, magic: 130 },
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
    name: "劍士",
    tier: 2,
    parentJobId: "job-6",
    proficiencyRequirements: [{ jobId: "job-6", level: 3 }],
    startingHealthPoints: null,
    startingManaPoints: null,
  }),
  jobDto({
    id: "job-15",
    name: "格鬥家",
    damage: {
      physicalWeights: { strength: 0.8, intelligence: 0, agility: 0.8, spirit: 0 },
      magicWeights: { strength: 0, intelligence: 0.5, agility: 0, spirit: 0 },
      stability: 70,
      normalAttack: "Both",
    },
  }),
]
