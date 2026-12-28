// 角色資料（來自 /api/characters/me 等回應），由 api/characterData.ts 轉換
export const attackKinds = ["Physical", "Magic"] as const

export type AttackKind = (typeof attackKinds)[number]

// 傷害造成的類型：普通攻擊等於判定的那一面；技能的出手可以是真實傷害
export const damageTypes = ["Physical", "Magic", "True"] as const

export type DamageType = (typeof damageTypes)[number]

export type BaseStats = {
  readonly strength: number
  readonly intelligence: number
  readonly agility: number
  readonly spirit: number
}

export type DerivedStats = {
  readonly physicalDamage: number
  readonly magicDamage: number
  readonly physicalArmor: number
  readonly magicArmor: number
  readonly hit: number
  readonly evasion: number
  readonly physicalCritical: number
  readonly magicCritical: number
  readonly physicalCriticalResistance: number
  readonly magicCriticalResistance: number
  readonly magicResistance: number
  readonly statusResistance: number
  readonly maxHealthPoints: number
  readonly maxManaPoints: number
}

// 有效值（裸點＋有效裝備，再套職業補正）
export type CharacterStats = BaseStats & DerivedStats

export type JobProficiency = {
  readonly jobId: string
  readonly proficiency: number
}

// 用藥 0 表示不用；住宿 -1 表示略過該條件；逃跑 0 表示不逃。兩種藥水沒選是 null
export type AdventureSettings = {
  readonly potionHealthPointsPercent: number
  readonly potionManaPointsPercent: number
  readonly restHealthPointsPercent: number
  readonly restManaPointsPercent: number
  readonly escapeHealthPointsPercent: number
  readonly healthPotionItemId: string | null
  readonly manaPotionItemId: string | null
}

export type CreateCharacterCommand = {
  readonly name: string
  readonly sex: number
  readonly birth: number
  readonly jobId: string
}

type CharacterVoParams = {
  name: string
  level: number
  experience: number
  nextLevelExperience: number
  money: number
  healthPoints: number
  manaPoints: number
  sex: number
  birth: number
  jobId: string
  jobName: string
  dominantAttackKind: AttackKind
  stats: CharacterStats
  baseStats: BaseStats
  baseMaxHealthPoints: number
  baseMaxManaPoints: number
  placeId: number
  placeName: string
  subPlace: number | null
  subPlaceName: string | null
  areaName: string
  jobProficiency: JobProficiency[]
  settings: AdventureSettings
}

export class CharacterVo {
  readonly name: string
  readonly level: number
  readonly experience: number
  readonly nextLevelExperience: number
  readonly money: number
  readonly healthPoints: number
  readonly manaPoints: number
  readonly sex: number
  readonly birth: number
  readonly jobId: string
  readonly jobName: string
  // 職業偏物理還是魔法：同時打出兩種傷害的一下照它選動作
  readonly dominantAttackKind: AttackKind
  readonly stats: CharacterStats
  // 裸點；畫面顯示「裸點（+裝備）」
  readonly baseStats: BaseStats
  // 不含裝備的 HP、SP 上限；背包預覽用
  readonly baseMaxHealthPoints: number
  readonly baseMaxManaPoints: number
  readonly placeId: number
  readonly placeName: string
  // 沒有子地區的地區為 null
  readonly subPlace: number | null
  readonly subPlaceName: string | null
  readonly areaName: string
  readonly jobProficiency: readonly JobProficiency[]
  readonly settings: AdventureSettings

  private constructor(params: CharacterVoParams) {
    this.name = params.name
    this.level = params.level
    this.experience = params.experience
    this.nextLevelExperience = params.nextLevelExperience
    this.money = params.money
    this.healthPoints = params.healthPoints
    this.manaPoints = params.manaPoints
    this.sex = params.sex
    this.birth = params.birth
    this.jobId = params.jobId
    this.jobName = params.jobName
    this.dominantAttackKind = params.dominantAttackKind
    this.stats = params.stats
    this.baseStats = params.baseStats
    this.baseMaxHealthPoints = params.baseMaxHealthPoints
    this.baseMaxManaPoints = params.baseMaxManaPoints
    this.placeId = params.placeId
    this.placeName = params.placeName
    this.subPlace = params.subPlace
    this.subPlaceName = params.subPlaceName
    this.areaName = params.areaName
    this.jobProficiency = params.jobProficiency
    this.settings = params.settings
  }

  static create(params: CharacterVoParams): CharacterVo {
    return new CharacterVo(params)
  }
}
