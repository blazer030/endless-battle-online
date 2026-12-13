type AreaVoParams = {
  id: string
  name: string
  placeIds: readonly number[]
  experienceMultiplier: number
}

export class AreaVo {
  readonly id: string
  readonly name: string
  readonly placeIds: readonly number[]
  readonly experienceMultiplier: number

  private constructor(params: AreaVoParams) {
    this.id = params.id
    this.name = params.name
    this.placeIds = params.placeIds
    this.experienceMultiplier = params.experienceMultiplier
  }

  static create(params: AreaVoParams): AreaVo {
    return new AreaVo(params)
  }
}

export type PlaceDropVo = { readonly itemId: string; readonly dropRarity: number }

type PlaceVoParams = {
  id: number
  name: string
  subPlaceNames: readonly string[]
  recommendedMinimum: number
  recommendedMaximum: number
  restricted: boolean
  drops: readonly PlaceDropVo[]
}

export class PlaceVo {
  readonly id: number
  readonly name: string
  readonly subPlaceNames: readonly string[]
  readonly recommendedMinimum: number
  readonly recommendedMaximum: number
  readonly restricted: boolean
  readonly drops: readonly PlaceDropVo[]

  private constructor(params: PlaceVoParams) {
    this.id = params.id
    this.name = params.name
    this.subPlaceNames = params.subPlaceNames
    this.recommendedMinimum = params.recommendedMinimum
    this.recommendedMaximum = params.recommendedMaximum
    this.restricted = params.restricted
    this.drops = params.drops
  }

  static create(params: PlaceVoParams): PlaceVo {
    return new PlaceVo(params)
  }
}
