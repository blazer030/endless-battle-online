import type { DropVo } from "../shared/drops"
import type { ContentElement } from "../shared/elements"
import type { MonsterRarity } from "./rarity"

export type MonsterSkillVo = {
  readonly skillId: string
  readonly level: number
  readonly activationRate: number
}

// 大區第 star 顆星的設定；drops 整份取代怪物原本的掉落
export type MonsterStarVo = {
  readonly star: number
  readonly drops: readonly DropVo[]
}

type MonsterVoParams = {
  id: string
  name: string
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
  encounterRate: number
  experience: number
  // 打贏的基本金錢（Lv 1 的值）
  money: number
  drops: readonly DropVo[]
  stars: readonly MonsterStarVo[]
  skills: readonly MonsterSkillVo[]
  exclusiveMissionId: string | null
  isNpc: boolean
  npcMessage: string | null
  // 內容寫的稀有度與可否孵化，沒寫是 null；有效值是遊戲實際用的，只供顯示
  rarity: MonsterRarity | null
  hatchable: boolean | null
  effectiveRarity: MonsterRarity
  effectiveHatchable: boolean
}

export class MonsterVo {
  readonly id: string
  readonly name: string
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
  readonly encounterRate: number
  readonly experience: number
  readonly money: number
  readonly drops: readonly DropVo[]
  readonly stars: readonly MonsterStarVo[]
  readonly skills: readonly MonsterSkillVo[]
  readonly exclusiveMissionId: string | null
  readonly isNpc: boolean
  readonly npcMessage: string | null
  readonly rarity: MonsterRarity | null
  readonly hatchable: boolean | null
  readonly effectiveRarity: MonsterRarity
  readonly effectiveHatchable: boolean

  private constructor(params: MonsterVoParams) {
    this.id = params.id
    this.name = params.name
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
    this.encounterRate = params.encounterRate
    this.experience = params.experience
    this.money = params.money
    this.drops = params.drops
    this.stars = params.stars
    this.skills = params.skills
    this.exclusiveMissionId = params.exclusiveMissionId
    this.isNpc = params.isNpc
    this.npcMessage = params.npcMessage
    this.rarity = params.rarity
    this.hatchable = params.hatchable
    this.effectiveRarity = params.effectiveRarity
    this.effectiveHatchable = params.effectiveHatchable
  }

  static create(params: MonsterVoParams): MonsterVo {
    return new MonsterVo(params)
  }
}
