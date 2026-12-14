import type { CharacterVo } from "./character"

// 牧場的資料（來自 /api/pets），由 api/companionData.ts 轉換
export const petPersonalities = ["Aggressive", "Cold", "Ironwall", "Desperate"] as const
export type PetPersonality = (typeof petPersonalities)[number]

// 能力由伺服器依物種、等級與親密度算出；物種從內容裡消失時為 null。
// nextFeedAt 之後才能再餵；activationPercent 是對目前的主角的登場率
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
  readonly age: number
  readonly nextFeedAt: Date
  readonly activationPercent: number
}

// 果實只加親密度
export type PetFood = {
  readonly id: string
  readonly name: string
  readonly intimacy: number
  readonly cost: number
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
