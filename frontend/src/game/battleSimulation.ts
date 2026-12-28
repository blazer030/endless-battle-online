// 模擬戰鬥（來自 /api/adventure/simulations），由 api/simulationData.ts 轉換
import type { BattleEvent } from "./battleEvents"
import type { BaseStats } from "./character"

export type SimulationTarget = {
  readonly placeId: number
  readonly subPlace: number | null
  readonly monsterId: string
}

// 十六個戰鬥數值；傷害是上限，不打那一種時是 null；暴擊傷害是 %
export type CombatRatings = {
  readonly physicalDamage: number | null
  readonly magicDamage: number | null
  readonly physicalArmor: number
  readonly magicArmor: number
  readonly physicalCritical: number
  readonly magicCritical: number
  readonly physicalCriticalResistance: number
  readonly magicCriticalResistance: number
  readonly physicalCriticalDamage: number
  readonly magicCriticalDamage: number
  readonly hit: number
  readonly evasion: number
  readonly magicResistance: number
  readonly statusResistance: number
  readonly armorPenetration: number
  readonly stability: number
}

export const statusKinds = ["debuff", "buff", "permanent"] as const
export type StatusKind = (typeof statusKinds)[number]

// remainingRounds 含這一回合，沒有期限時 null；effects 是後端寫好的說明，一個效果一行；
// added 是這個事件剛上的或重新上的
export type BattleStatus = {
  readonly skillId: string
  readonly skillName: string
  readonly kind: StatusKind
  readonly remainingRounds: number | null
  readonly untilNextHit: boolean
  readonly stacks: number | null
  readonly effects: readonly string[]
  readonly added: boolean
}

// 屬性是編號（0 無，1～6 地水火木風毒）
export type SideSnapshot = {
  readonly healthPoints: number
  readonly maxHealthPoints: number
  readonly manaPoints: number
  readonly maxManaPoints: number
  readonly defenceElement: number
  readonly ratings: CombatRatings
  readonly statuses: readonly BattleStatus[]
}

export type BattleSnapshot = { readonly player: SideSnapshot; readonly monster: SideSnapshot }

// entryRatings 是開打時的數值，已含雙方的常駐效果
export type SimulatedSide = BaseStats & {
  readonly name: string
  readonly level: number
  readonly element: number
  readonly entryRatings: CombatRatings
}

type BattleSimulationVoParams = {
  placeId: number
  subPlace: number | null
  stars: number
  player: SimulatedSide
  monster: SimulatedSide
  events: readonly BattleEvent[]
  entry: BattleSnapshot
  snapshots: readonly BattleSnapshot[]
}

export class BattleSimulationVo {
  readonly placeId: number
  readonly subPlace: number | null
  readonly stars: number
  readonly player: SimulatedSide
  readonly monster: SimulatedSide
  readonly events: readonly BattleEvent[]
  // 第一個事件之前
  readonly entry: BattleSnapshot
  // 跟 events 一一對應：那個事件之後雙方的樣子
  readonly snapshots: readonly BattleSnapshot[]

  private constructor(params: BattleSimulationVoParams) {
    this.placeId = params.placeId
    this.subPlace = params.subPlace
    this.stars = params.stars
    this.player = params.player
    this.monster = params.monster
    this.events = params.events
    this.entry = params.entry
    this.snapshots = params.snapshots
  }

  static create(params: BattleSimulationVoParams): BattleSimulationVo {
    return new BattleSimulationVo(params)
  }
}
