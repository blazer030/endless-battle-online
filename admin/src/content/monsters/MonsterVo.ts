import type { ContentElement } from "../shared/elements"

export type MonsterDropVo = { readonly itemId: string; readonly dropRarity: number }

export type MonsterSkillVo = {
  readonly skillId: string
  readonly level: number
  readonly activationRate: number
}

type MonsterVoParams = {
  id: string
  name: string
  level: number
  hitPoints: number
  skillPoints: number
  physicalDamage: number
  magicDamage: number
  physicalArmor: number
  magicArmor: number
  // 可選：null 是內容沒寫，戰鬥用預設值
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
  jobExperience: number
  encounterRate: number
  placeId: number
  subPlaceIndexes: readonly number[]
  drops: readonly MonsterDropVo[]
  skills: readonly MonsterSkillVo[]
  exclusiveMissionId: string | null
  isNpc: boolean
  npcMessage: string | null
}

export class MonsterVo {
  readonly id: string
  readonly name: string
  readonly level: number
  readonly hitPoints: number
  readonly skillPoints: number
  readonly physicalDamage: number
  readonly magicDamage: number
  readonly physicalArmor: number
  readonly magicArmor: number
  readonly hit: number | null
  readonly evasion: number | null
  readonly stability: number | null
  readonly armorPenetration: number | null
  readonly physicalCritical: number | null
  readonly magicCritical: number | null
  readonly physicalCriticalResistance: number | null
  readonly magicCriticalResistance: number | null
  readonly magicResistance: number | null
  readonly statusResistance: number | null
  readonly strength: number
  readonly intelligence: number
  readonly agility: number
  readonly spirit: number
  readonly element: ContentElement
  readonly jobExperience: number
  readonly encounterRate: number
  readonly placeId: number
  readonly subPlaceIndexes: readonly number[]
  readonly drops: readonly MonsterDropVo[]
  readonly skills: readonly MonsterSkillVo[]
  readonly exclusiveMissionId: string | null
  readonly isNpc: boolean
  readonly npcMessage: string | null

  private constructor(params: MonsterVoParams) {
    this.id = params.id
    this.name = params.name
    this.level = params.level
    this.hitPoints = params.hitPoints
    this.skillPoints = params.skillPoints
    this.physicalDamage = params.physicalDamage
    this.magicDamage = params.magicDamage
    this.physicalArmor = params.physicalArmor
    this.magicArmor = params.magicArmor
    this.hit = params.hit
    this.evasion = params.evasion
    this.stability = params.stability
    this.armorPenetration = params.armorPenetration
    this.physicalCritical = params.physicalCritical
    this.magicCritical = params.magicCritical
    this.physicalCriticalResistance = params.physicalCriticalResistance
    this.magicCriticalResistance = params.magicCriticalResistance
    this.magicResistance = params.magicResistance
    this.statusResistance = params.statusResistance
    this.strength = params.strength
    this.intelligence = params.intelligence
    this.agility = params.agility
    this.spirit = params.spirit
    this.element = params.element
    this.jobExperience = params.jobExperience
    this.encounterRate = params.encounterRate
    this.placeId = params.placeId
    this.subPlaceIndexes = params.subPlaceIndexes
    this.drops = params.drops
    this.skills = params.skills
    this.exclusiveMissionId = params.exclusiveMissionId
    this.isNpc = params.isNpc
    this.npcMessage = params.npcMessage
  }

  static create(params: MonsterVoParams): MonsterVo {
    return new MonsterVo(params)
  }
}
