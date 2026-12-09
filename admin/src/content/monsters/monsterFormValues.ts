import type { ContentElement } from "../shared/elements"
import { MonsterVo } from "./MonsterVo"

export type MonsterFormValues = {
  id: string
  name: string
  level: number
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
  placeId: number
  subPlaceIndexes: number[]
  // 新增時留白（必填），表單檢查擋下才不會送出
  experience: number | null
  drops: { itemId: string; dropRarity: number }[]
  skills: { skillId: string; level: number; activationRate: number }[]
  // 空字串代表「無」：下拉選單的值不能是 null
  exclusiveMissionId: string
  isNpc: boolean
  npcMessage: string
}

export const blankMonsterValues: MonsterFormValues = {
  id: "",
  name: "",
  level: 0,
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
  placeId: 0,
  subPlaceIndexes: [],
  experience: null,
  drops: [],
  skills: [],
  exclusiveMissionId: "",
  isNpc: false,
  npcMessage: "",
}

export function monsterToValues(monster: MonsterVo): MonsterFormValues {
  return {
    id: monster.id,
    name: monster.name,
    level: monster.level,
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
    placeId: monster.placeId,
    subPlaceIndexes: [...monster.subPlaceIndexes],
    experience: monster.experience,
    drops: monster.drops.map((drop) => ({ ...drop })),
    skills: monster.skills.map((skill) => ({ ...skill })),
    exclusiveMissionId: monster.exclusiveMissionId ?? "",
    isNpc: monster.isNpc,
    npcMessage: monster.npcMessage ?? "",
  }
}

// NPC 不戰鬥：隱藏的戰鬥欄位存回 0，掉落與技能清空
const npcCombatValues = {
  level: 0,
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
  drops: [],
  skills: [],
} as const

export function monsterFromValues(values: MonsterFormValues): MonsterVo {
  return MonsterVo.create({
    ...values,
    experience: values.experience ?? 0,
    ...(values.isNpc ? npcCombatValues : {}),
    id: values.id.trim(),
    exclusiveMissionId: values.exclusiveMissionId === "" ? null : values.exclusiveMissionId,
    npcMessage: values.isNpc && values.npcMessage !== "" ? values.npcMessage : null,
  })
}
