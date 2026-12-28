import type { DropVo } from "../shared/drops"

// 第 1 顆星一開始就有，liberation 是 null；minimumMonsterLevel 為 null 表示不限
export type LiberationVo = {
  readonly title: string
  readonly kills: readonly {
    readonly monsterId: string
    readonly count: number
    readonly minimumMonsterLevel: number | null
  }[]
  readonly deliver: readonly { readonly itemId: string; readonly quantity: number }[]
}

export type AreaStarVo = {
  readonly levelBonus: number
  readonly experienceMultiplier: number
  readonly liberation: LiberationVo | null
}

export const firstStar: AreaStarVo = { levelBonus: 0, experienceMultiplier: 1, liberation: null }

type AreaVoParams = {
  id: string
  name: string
  placeIds: readonly number[]
  experienceMultiplier: number
  published: boolean
  stars: readonly AreaStarVo[]
}

export class AreaVo {
  readonly id: string
  readonly name: string
  readonly placeIds: readonly number[]
  readonly experienceMultiplier: number
  readonly published: boolean
  readonly stars: readonly AreaStarVo[]

  private constructor(params: AreaVoParams) {
    this.id = params.id
    this.name = params.name
    this.placeIds = params.placeIds
    this.experienceMultiplier = params.experienceMultiplier
    this.published = params.published
    this.stars = params.stars
  }

  static create(params: AreaVoParams): AreaVo {
    return new AreaVo(params)
  }
}

type PlaceVoParams = {
  id: number
  name: string
  subPlaceNames: readonly string[]
  recommendedMinimum: number
  recommendedMaximum: number
  drops: readonly DropVo[]
}

export class PlaceVo {
  readonly id: number
  readonly name: string
  readonly subPlaceNames: readonly string[]
  readonly recommendedMinimum: number
  readonly recommendedMaximum: number
  readonly drops: readonly DropVo[]

  private constructor(params: PlaceVoParams) {
    this.id = params.id
    this.name = params.name
    this.subPlaceNames = params.subPlaceNames
    this.recommendedMinimum = params.recommendedMinimum
    this.recommendedMaximum = params.recommendedMaximum
    this.drops = params.drops
  }

  static create(params: PlaceVoParams): PlaceVo {
    return new PlaceVo(params)
  }
}
