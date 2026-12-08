import type { GrowthStatKey } from "./jobBook"
import type { JobBonusTarget } from "./jobBonus"

// 能力明細的一個值：base 是自己的能力、調整後的敏捷或精神×係數（戰鬥值）、護甲為 0；
// fromStat 只有戰鬥值有；subtotal 是 base＋equipment＋兩種固定值；value 等於角色資料的數字；
// floored 是能力或戰鬥值算出來低於 0、value 當成 0（護甲不會）。
// 中間值都由後端算好，前端只排版
export type StatBreakdownValue = {
  readonly target: JobBonusTarget
  readonly fromStat: GrowthStatKey | null
  readonly base: number
  readonly equipment: number
  readonly jobFlat: number
  readonly proficiencyFlat: number
  readonly subtotal: number
  readonly jobPercent: number
  readonly proficiencyPercent: number
  readonly value: number
  readonly floored: boolean
}

// product 是 value×weight（不捨入），各項的和是 baseDamage
export type DamageTerm = {
  readonly stat: GrowthStatKey
  readonly value: number
  readonly weight: number
  readonly product: number
}

// baseDamage 是各項能力×權重的和（不捨入）；maximum、minimum 是戰鬥用的傷害範圍
export type DamageBreakdown = {
  readonly terms: readonly DamageTerm[]
  readonly baseDamage: number
  readonly multiplier: number
  readonly equipmentAttack: number
  readonly maximum: number
  readonly stability: number
  readonly minimum: number
}

type StatBreakdownVoParams = {
  values: StatBreakdownValue[]
  physicalDamage: DamageBreakdown | null
  magicDamage: DamageBreakdown | null
}

// values 照力量、智力、敏捷、精神、八個戰鬥值、物理護甲、魔法護甲；職業不打的那種傷害為 null
export class StatBreakdownVo {
  readonly values: readonly StatBreakdownValue[]
  readonly physicalDamage: DamageBreakdown | null
  readonly magicDamage: DamageBreakdown | null

  private constructor(params: StatBreakdownVoParams) {
    this.values = params.values
    this.physicalDamage = params.physicalDamage
    this.magicDamage = params.magicDamage
  }

  static create(params: StatBreakdownVoParams): StatBreakdownVo {
    return new StatBreakdownVo(params)
  }
}
