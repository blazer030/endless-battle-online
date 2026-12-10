import type { AdventureOfflineVo } from "./battleEvents"
import type { CharacterVo } from "./character"

// 轉生的資料（來自 /api/rebirth），由 api/rebirthData.ts 轉換

// 六項的順序固定：四項能力、基礎 HP 上限、基礎 SP 上限
export const rebirthAbilities = [
  "strength",
  "intelligence",
  "agility",
  "spirit",
  "maxHealthPoints",
  "maxManaPoints",
] as const

export type RebirthAbility = (typeof rebirthAbilities)[number]

export type RebirthTier = { readonly level: number; readonly percent: number }

// current：角色本身的值（不含裝備、住宿、密藥、職業補正）；after：現在轉生會得到的值
export type RebirthAbilityRow = {
  readonly ability: RebirthAbility
  readonly current: number
  readonly growth: number
  readonly retained: number
  readonly after: number
}

type RebirthPreviewVoParams = {
  level: number
  requiredLevel: number
  available: boolean
  retainPercent: number
  tiers: readonly RebirthTier[]
  abilities: readonly RebirthAbilityRow[]
}

export class RebirthPreviewVo {
  readonly level: number
  readonly requiredLevel: number
  readonly available: boolean
  readonly retainPercent: number
  readonly tiers: readonly RebirthTier[]
  readonly abilities: readonly RebirthAbilityRow[]

  private constructor(params: RebirthPreviewVoParams) {
    this.level = params.level
    this.requiredLevel = params.requiredLevel
    this.available = params.available
    this.retainPercent = params.retainPercent
    this.tiers = params.tiers
    this.abilities = params.abilities
  }

  static create(params: RebirthPreviewVoParams): RebirthPreviewVo {
    return new RebirthPreviewVo(params)
  }
}

export type RebirthRetained = { readonly ability: RebirthAbility; readonly amount: number }

// 轉生的回應：更新後的角色、這次的比例與六項保留量，以及轉生前先結算的那段離開期間
type RebirthResultVoParams = {
  character: CharacterVo
  retainPercent: number
  retained: readonly RebirthRetained[]
  offline: AdventureOfflineVo
}

export class RebirthResultVo {
  readonly character: CharacterVo
  readonly retainPercent: number
  readonly retained: readonly RebirthRetained[]
  readonly offline: AdventureOfflineVo

  private constructor(params: RebirthResultVoParams) {
    this.character = params.character
    this.retainPercent = params.retainPercent
    this.retained = params.retained
    this.offline = params.offline
  }

  static create(params: RebirthResultVoParams): RebirthResultVo {
    return new RebirthResultVo(params)
  }
}
