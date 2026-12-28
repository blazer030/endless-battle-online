import type { BuffKind } from "./buffs"
import { categoryLabel, type ConsumableKind, type ItemCategory, type StatBonus } from "./inventory"
import { facilitySignCenter } from "./town"

// 勳章所的資料（來自 /api/honour），由 api/companionData.ts 轉換
export type HonourMedal = { readonly itemId: string; readonly name: string; readonly owned: number }

export type HonourCost = {
  readonly itemId: string
  readonly name: string
  readonly quantity: number
  readonly owned: number
}

export const honourExchangeKinds = ["mercenary", "item"] as const
export type HonourExchangeKind = (typeof honourExchangeKinds)[number]

export const honourRequirementStats = ["strength", "intelligence", "agility", "spirit"] as const
export type HonourRequirementStat = (typeof honourRequirementStats)[number]

// met：換上後是否達到（伺服器判斷，同背包與商店）
export type HonourRequirement = {
  readonly stat: HonourRequirementStat
  readonly minimum: number
  readonly met: boolean
}

// 兌換道具的詳情；elixir 只有密藥有
export type HonourItemDetail = {
  readonly category: ItemCategory
  readonly consumable: ConsumableKind
  readonly bonus: StatBonus
  readonly requirements: readonly HonourRequirement[]
  readonly holes: number
  readonly refineMax: number
  readonly bound: boolean
  readonly supplyHealthPoints: number
  readonly supplyManaPoints: number
  readonly amount: number
  readonly elixir: {
    readonly kind: BuffKind
    readonly multiplier: number
    readonly seconds: number
  } | null
}

export type HonourMercenaryDetail = {
  readonly fights: number
  readonly moneyPercent: number
  readonly dropPercent: number
  readonly experiencePercent: number
  readonly deathCost: number
}

// rewardId 是傭兵或道具的 id，依 kind 而定；item 與 mercenary 依 kind 恰好一個有值
export type HonourExchange = {
  readonly id: string
  readonly kind: HonourExchangeKind
  readonly rewardId: string
  readonly rewardName: string
  readonly quantity: number
  readonly cost: readonly HonourCost[]
  readonly affordable: boolean
  readonly item: HonourItemDetail | null
  readonly mercenary: HonourMercenaryDetail | null
}

type HonourShopVoParams = {
  medals: readonly HonourMedal[]
  exchanges: readonly HonourExchange[]
  hiredMercenaryName: string | null
}

export class HonourShopVo {
  readonly medals: readonly HonourMedal[]
  readonly exchanges: readonly HonourExchange[]
  // 目前契約的名字，沒有契約為 null
  readonly hiredMercenaryName: string | null

  private constructor(params: HonourShopVoParams) {
    this.medals = params.medals
    this.exchanges = params.exchanges
    this.hiredMercenaryName = params.hiredMercenaryName
  }

  static create(params: HonourShopVoParams): HonourShopVo {
    return new HonourShopVo(params)
  }
}

// 五枚勳章的道具 id（預載用）
export const MedalKeys = ["item-1304", "item-1305", "item-1306", "item-1307", "item-2222"] as const

// 展開圓心＝公會前「勳章所」名牌中心，取整
export const honourRevealOrigin = (stageHeight: number) => {
  const center = facilitySignCenter("honour", stageHeight)
  return { x: Math.round(center.x), y: Math.round(center.y) }
}

export const durationText = (seconds: number) =>
  seconds % 3600 === 0 ? `${seconds / 3600} 小時` : `${Math.round(seconds / 60)} 分鐘`

export const categoryLine = (item: HonourItemDetail) =>
  item.bound ? `${categoryLabel(item.category)}・綁定` : categoryLabel(item.category)
