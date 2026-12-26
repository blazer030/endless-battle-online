import type { SkillDto } from "./SkillConverter"
import { skillDto, skillLevel } from "./testData"

// 表單測試用的假技能：各帶一種要編輯的零件，編號、名稱與數值都是自己定的，和正式內容無關
const always = [{ kind: "Chance", percent: 100 }]

const attack = (id: string, name: string, levels: SkillDto["levels"]) =>
  skillDto({ id, name, role: "Attack", maxLevel: levels.length, levels })

const support = (id: string, name: string, levels: SkillDto["levels"]) =>
  skillDto({ id, name, maxLevel: levels.length, levels })

const passive = (id: string, name: string, levels: SkillDto["levels"]) =>
  skillDto({ id, name, slotType: "Passive", maxLevel: levels.length, levels })

// SkillDto 的零件是寬的型別，這裡照各種零件自己的欄位寫
const level = (number: number, overrides: Record<string, unknown>) =>
  skillLevel(number, overrides as Partial<SkillDto["levels"][number]>)

const reduction = (percent: number, more: object = {}) => ({
  kind: "DamageReduction",
  attackKind: "Physical",
  percent,
  rounds: 0,
  ...more,
})

// 第 2 級多一筆只在 HP 低時生效的減傷
export const lowHitPointsGuard = passive("skill-901", "測試守勢", [
  level(1, { conditions: [], costs: [], effects: [reduction(4)] }),
  level(2, {
    conditions: [],
    costs: [],
    effects: [reduction(6), reduction(7, { whileHitPointsBelow: 30 })],
  }),
])

// 兩面的出手，兩級的倍率不同
export const twoSidedSlash = attack("skill-902", "測試雙面斬", [
  level(1, {
    cooldown: 3,
    effects: [],
    strikes: [{ source: "BothDamage", physicalPercent: 70, magicPercent: 85 }],
  }),
  level(2, {
    cooldown: 3,
    effects: [],
    strikes: [{ source: "BothDamage", physicalPercent: 75, magicPercent: 95 }],
  }),
])

const poison = (maximum: number) => ({
  source: "MagicDamage",
  percent: 60,
  damageType: "Magic",
  onHit: [
    {
      kind: "DamageOverTime",
      scaling: [{ basis: "MagicDamage", ratio: 0.2 }],
      rounds: 3,
      layers: { perApplication: 1, maximum },
    },
  ],
})

// 命中後疊層的持續傷害
export const layeredPoison = attack("skill-903", "測試毒擊", [
  level(1, { cooldown: 1, effects: [], strikes: [poison(5)] }),
  level(2, { cooldown: 1, effects: [], strikes: [poison(7)] }),
])

const weaken = (stat: string, percent: number) => ({
  kind: "StatChange",
  target: "Opponent",
  stat,
  percent,
  rounds: 2,
})

// 第 2 級的第二筆效果壓低對手的技能發動機率
export const chanceWeakening = support("skill-904", "測試印記", [
  level(1, { cooldown: 5, effects: [weaken("PhysicalDamage", -10)] }),
  level(2, {
    cooldown: 5,
    effects: [weaken("PhysicalDamage", -15), weaken("SkillActivationChance", -20)],
  }),
])

// 延後 2 回合的出手，暴擊後縮短冷卻
export const delayedStrike = attack("skill-911", "測試落石", [
  level(1, {
    cooldown: 8,
    conditions: always,
    effects: [{ kind: "ShortenCooldown", percent: 50, when: "AnyStrikeCritical" }],
    strikes: [{ source: "MagicDamage", percent: 300, damageType: "Magic" }],
    strikeDelayRounds: 2,
  }),
])

// 第二筆出手等前面全部暴擊
export const criticalChain = attack("skill-912", "測試連彈", [
  level(1, {
    cooldown: 4,
    effects: [],
    strikes: [
      { source: "MagicDamage", percent: 60, hits: 3, damageType: "Magic" },
      {
        source: "MagicDamage",
        percent: 60,
        damageType: "Magic",
        when: "AllPreviousStrikesCritical",
      },
    ],
  }),
])

const substitution = {
  kind: "ArmorSubstitution",
  damageType: "Physical",
  armor: "MagicArmor",
  rounds: 4,
}

// 改用另一種護甲；第 2 級的第二筆把傷害改扣 SP
export const manaShield = support("skill-913", "測試護罩", [
  level(1, { cooldown: 7, effects: [substitution] }),
  level(2, {
    cooldown: 7,
    effects: [substitution, { kind: "DamageToSkillPoints", percent: 25, rounds: 4 }],
  }),
])

const petStrike = [{ source: "PhysicalDamage", percent: 90, damageType: "Physical" }]

// 寵物補一下；第 2 級有寵物 HP 高時的加成
export const petAssist = attack("skill-921", "測試合擊", [
  level(1, {
    cooldown: 4,
    effects: [{ kind: "PetAssist", percent: 60, alwaysHit: true, rounds: 0 }],
    strikes: petStrike,
  }),
  level(2, {
    cooldown: 4,
    effects: [
      {
        kind: "PetAssist",
        percent: 65,
        alwaysHit: true,
        bonus: { petHitPointsAbove: 40, percent: 20 },
        rounds: 0,
      },
    ],
    strikes: petStrike,
  }),
])

const petRaise = (stat: string) => ({
  kind: "StatChange",
  target: "Pet",
  stat,
  percent: 7,
  rounds: 0,
})

// 常駐提高寵物的兩種傷害
export const petBond = passive("skill-922", "測試羈絆", [
  level(1, {
    conditions: [],
    costs: [],
    effects: [petRaise("PhysicalDamage"), petRaise("MagicDamage")],
  }),
])
