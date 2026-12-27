// 資訊頁機制分頁裡來自遊戲內容的數字（/api/public/info/guide），由 api/infoGuideData.ts 轉換
import type { BuffKind } from "./buffs"

// liberationKills 是解放到這顆星要打倒的總隻數，不用解放時 null
export type GuideStar = {
  readonly stars: number
  readonly levelBonus: number
  readonly experienceMultiplier: number
  readonly liberationKills: number | null
}

export type GuideArea = {
  readonly areaId: string
  readonly areaName: string
  readonly stars: readonly GuideStar[]
}

export type GuideInnRoom = {
  readonly name: string
  readonly kind: BuffKind
  readonly multiplier: number
  readonly pricePerLevel: number
}

export type GuideMercenary = {
  readonly name: string
  readonly fights: number
  readonly experiencePercent: number
  readonly moneyPercent: number
  readonly dropPercent: number
  readonly deathCost: number
}

export type InfoGuideVo = {
  readonly areaStars: readonly GuideArea[]
  readonly inn: { readonly seconds: number; readonly rooms: readonly GuideInnRoom[] }
  readonly mercenaries: readonly GuideMercenary[]
  // 熟練度各級的累積點數；職業之間不同時 null
  readonly proficiencyLevelTotals: readonly number[] | null
}
