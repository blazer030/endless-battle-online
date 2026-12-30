import type { CharacterVo } from "./character"
import type { MonsterRarity } from "./infoMonsters"

// 牧場的資料（來自 /api/pets），由 api/companionData.ts 轉換
export const petPersonalities = ["Aggressive", "Cold", "Ironwall", "Desperate"] as const
export type PetPersonality = (typeof petPersonalities)[number]

// 四項加成；points 是總點數（果實＋個性，1 點 0.1%），fruitPoints 是其中果實的部分
export const petBonusKinds = ["PhysicalDamage", "MagicDamage", "HealthPoints", "Entry"] as const
export type PetBonusKind = (typeof petBonusKinds)[number]

export type PetBonus = { readonly points: number; readonly fruitPoints: number }

export type PetBonuses = {
  readonly physicalDamage: PetBonus
  readonly magicDamage: PetBonus
  readonly healthPoints: PetBonus
  readonly entry: PetBonus
}

// 能力、加成與養成數值都由伺服器算出；能力在物種從內容裡消失時為 null。
// nextFeedAt 之後才能再餵；activationPercent 是對目前的主角的登場率；
// experienceToNextLevel 在最高等級時是 0；absorbWorth 是被餵掉時給的經驗
export type Pet = {
  readonly id: number
  readonly monsterId: string
  readonly species: string
  readonly name: string
  readonly personality: PetPersonality
  readonly level: number
  readonly maxHealthPoints: number | null
  readonly maxManaPoints: number | null
  readonly physicalDamage: number | null
  readonly magicDamage: number | null
  readonly physicalArmor: number | null
  readonly magicArmor: number | null
  readonly agility: number | null
  readonly spirit: number | null
  readonly element: number | null
  readonly satiety: number
  readonly intimacy: number
  readonly carried: boolean
  readonly locked: boolean
  readonly age: number
  readonly nextFeedAt: Date
  readonly activationPercent: number
  readonly experience: number
  readonly experienceToNextLevel: number
  readonly maxLevel: number
  readonly absorbWorth: number
  readonly bonuses: PetBonuses
  readonly strength: number | null
  readonly intelligence: number | null
  readonly hit: number | null
  readonly evasion: number | null
  readonly physicalCritical: number | null
  readonly magicCritical: number | null
  readonly physicalCriticalResistance: number | null
  readonly magicCriticalResistance: number | null
  readonly magicResistance: number | null
  readonly statusResistance: number | null
  readonly rarity: MonsterRarity
}

// 果實加親密度，也在 bonus 那一項加 points 點
export type PetFood = {
  readonly id: string
  readonly name: string
  readonly intimacy: number
  readonly cost: number
  readonly bonus: PetBonusKind
  readonly points: number
}

// 果實槽上的效果
export const fruitEffect = (food: PetFood) => `♥+${food.intimacy}`

type PetsVoParams = { pets: readonly Pet[]; maxPets: number; foods: readonly PetFood[] }

export class PetsVo {
  readonly pets: readonly Pet[]
  readonly maxPets: number
  readonly foods: readonly PetFood[]

  private constructor(params: PetsVoParams) {
    this.pets = params.pets
    this.maxPets = params.maxPets
    this.foods = params.foods
  }

  static create(params: PetsVoParams): PetsVo {
    return new PetsVo(params)
  }
}

// 餵食會扣錢，回應帶著更新後的角色
type PetFeedVoParams = { pets: PetsVo; character: CharacterVo }

export class PetFeedVo {
  readonly pets: PetsVo
  readonly character: CharacterVo

  private constructor(params: PetFeedVoParams) {
    this.pets = params.pets
    this.character = params.character
  }

  static create(params: PetFeedVoParams): PetFeedVo {
    return new PetFeedVo(params)
  }
}

// WOG js/wog_pet.js 的 pet_type
const personalityLabels: Record<PetPersonality, string> = {
  Aggressive: "積極",
  Cold: "冷酷",
  Ironwall: "鐵壁",
  Desperate: "危急",
}

export const personalityLabel = (personality: PetPersonality) => personalityLabels[personality]

// 餵寵物的預覽（規格 pet-growth「Pet levels and the experience they need」）：升下一級要 100 × 目前等級，
// 多的留著、夠就繼續升；到最高等級（清單給的 maxLevel）時經驗歸 0、多的丟掉。伺服器用同一條規則結算
const experiencePerLevel = 100

// 下一級所需：100 × 目前等級；最高等級時 0
export const experienceToNextLevel = (level: number, maxLevel: number) =>
  level >= maxLevel ? 0 : experiencePerLevel * level

export const levelAfterAbsorbing = (
  pet: { readonly level: number; readonly experience: number; readonly maxLevel: number },
  worth: number,
): { level: number; experience: number } => {
  let level = pet.level
  let experience = pet.experience + worth
  while (level < pet.maxLevel && experience >= experiencePerLevel * level) {
    experience -= experiencePerLevel * level
    level += 1
  }
  return { level, experience: level >= pet.maxLevel ? 0 : experience }
}
