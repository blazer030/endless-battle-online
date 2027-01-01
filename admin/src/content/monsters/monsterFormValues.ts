import type { DropFormValues } from "../shared/drops"
import type { ContentElement } from "../shared/elements"
import { MonsterVo } from "./MonsterVo"
import { defaultHatchable, defaultRarity, type MonsterRarity } from "./rarity"

// 空字串代表「沒寫」：稀有度依出現率、可孵化用預設
export type HatchChoice = "" | "yes" | "no"

export type MonsterStarFormValues = { star: number; drops: DropFormValues[] }

export type MonsterFormValues = {
  id: string
  name: string
  hitPoints: number
  skillPoints: number
  physicalDamage: number
  magicDamage: number
  physicalArmor: number
  magicArmor: number
  hit: number | null
  evasion: number | null
  stability: number | null
  armorPenetration: number | null
  physicalCritical: number | null
  magicCritical: number | null
  physicalCriticalResistance: number | null
  magicCriticalResistance: number | null
  magicResistance: number | null
  statusResistance: number | null
  strength: number
  intelligence: number
  agility: number
  spirit: number
  element: ContentElement
  encounterRate: number
  // 新增時留白（必填），表單檢查擋下才不會送出
  experience: number | null
  money: number
  drops: DropFormValues[]
  stars: MonsterStarFormValues[]
  skills: { skillId: string; level: number; activationRate: number }[]
  // 空字串代表「無」：下拉選單的值不能是 null
  exclusiveMissionId: string
  isNpc: boolean
  npcMessage: string
  rarity: MonsterRarity | ""
  hatchable: HatchChoice
}

export const blankMonsterValues: MonsterFormValues = {
  id: "",
  name: "",
  hitPoints: 0,
  skillPoints: 0,
  physicalDamage: 0,
  magicDamage: 0,
  physicalArmor: 0,
  magicArmor: 0,
  hit: null,
  evasion: null,
  stability: null,
  armorPenetration: null,
  physicalCritical: null,
  magicCritical: null,
  physicalCriticalResistance: null,
  magicCriticalResistance: null,
  magicResistance: null,
  statusResistance: null,
  strength: 0,
  intelligence: 0,
  agility: 0,
  spirit: 0,
  element: "None",
  encounterRate: 0,
  experience: null,
  money: 0,
  drops: [],
  stars: [],
  skills: [],
  exclusiveMissionId: "",
  isNpc: false,
  npcMessage: "",
  rarity: "",
  hatchable: "",
}

export function monsterToValues(monster: MonsterVo): MonsterFormValues {
  return {
    id: monster.id,
    name: monster.name,
    hitPoints: monster.hitPoints,
    skillPoints: monster.skillPoints,
    physicalDamage: monster.physicalDamage,
    magicDamage: monster.magicDamage,
    physicalArmor: monster.physicalArmor,
    magicArmor: monster.magicArmor,
    hit: monster.hit,
    evasion: monster.evasion,
    stability: monster.stability,
    armorPenetration: monster.armorPenetration,
    physicalCritical: monster.physicalCritical,
    magicCritical: monster.magicCritical,
    physicalCriticalResistance: monster.physicalCriticalResistance,
    magicCriticalResistance: monster.magicCriticalResistance,
    magicResistance: monster.magicResistance,
    statusResistance: monster.statusResistance,
    strength: monster.strength,
    intelligence: monster.intelligence,
    agility: monster.agility,
    spirit: monster.spirit,
    element: monster.element,
    encounterRate: monster.encounterRate,
    experience: monster.experience,
    money: monster.money,
    drops: monster.drops.map((drop) => ({ ...drop })),
    stars: monster.stars.map(({ star, drops }) => ({
      star,
      drops: drops.map((drop) => ({ ...drop })),
    })),
    skills: monster.skills.map((skill) => ({ ...skill })),
    exclusiveMissionId: monster.exclusiveMissionId ?? "",
    isNpc: monster.isNpc,
    npcMessage: monster.npcMessage ?? "",
    rarity: monster.rarity ?? "",
    hatchable: monster.hatchable === null ? "" : monster.hatchable ? "yes" : "no",
  }
}

const statedHatchable = (choice: HatchChoice) => (choice === "" ? null : choice === "yes")

// NPC 不戰鬥：隱藏的戰鬥欄位存回 0，掉落與技能清空
const npcCombatValues = {
  hitPoints: 0,
  skillPoints: 0,
  physicalDamage: 0,
  magicDamage: 0,
  physicalArmor: 0,
  magicArmor: 0,
  hit: null,
  evasion: null,
  stability: null,
  armorPenetration: null,
  physicalCritical: null,
  magicCritical: null,
  physicalCriticalResistance: null,
  magicCriticalResistance: null,
  magicResistance: null,
  statusResistance: null,
  strength: 0,
  intelligence: 0,
  agility: 0,
  spirit: 0,
  element: "None",
  experience: 0,
  money: 0,
  drops: [],
  stars: [],
  skills: [],
} as const

export function monsterFromValues(values: MonsterFormValues): MonsterVo {
  const exclusiveMissionId = values.exclusiveMissionId === "" ? null : values.exclusiveMissionId
  const rarity = values.rarity === "" ? null : values.rarity
  // 任務怪不能孵：鎖住時只保留內容原本寫的「不可以」
  const hatchable =
    exclusiveMissionId !== null && values.hatchable === "yes"
      ? null
      : statedHatchable(values.hatchable)
  return MonsterVo.create({
    ...values,
    experience: values.experience ?? 0,
    ...(values.isNpc ? npcCombatValues : {}),
    id: values.id.trim(),
    exclusiveMissionId,
    npcMessage: values.isNpc && values.npcMessage !== "" ? values.npcMessage : null,
    rarity,
    hatchable,
    effectiveRarity: rarity ?? defaultRarity(values.encounterRate),
    effectiveHatchable: defaultHatchable(exclusiveMissionId) && (hatchable ?? true),
  })
}
