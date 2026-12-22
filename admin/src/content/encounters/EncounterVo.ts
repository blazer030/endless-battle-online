type EncounterVoParams = {
  placeId: number
  subPlace: number | null
  monsterId: string
  minimumLevel: number
  maximumLevel: number
  minimumStars: number
}

// encounters.json 的一列；id 由地點、分區（沒有寫 0）、怪物組成，和 API 的算法相同
export class EncounterVo {
  readonly id: string
  readonly placeId: number
  readonly subPlace: number | null
  readonly monsterId: string
  readonly minimumLevel: number
  readonly maximumLevel: number
  readonly minimumStars: number

  private constructor(params: EncounterVoParams) {
    this.id = `${params.placeId}:${params.subPlace ?? 0}:${params.monsterId}`
    this.placeId = params.placeId
    this.subPlace = params.subPlace
    this.monsterId = params.monsterId
    this.minimumLevel = params.minimumLevel
    this.maximumLevel = params.maximumLevel
    this.minimumStars = params.minimumStars
  }

  static create(params: EncounterVoParams): EncounterVo {
    return new EncounterVo(params)
  }
}
