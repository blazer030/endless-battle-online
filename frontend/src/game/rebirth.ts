import { AdventureOfflineVo } from "./battleEvents"
import type { CharacterVo } from "./character"
import {
  newlyInactiveEquipment,
  type EquipmentState,
  type Wearer,
  type WornEquipment,
} from "./equipmentActivity"
import { formatNumber } from "./format"
import { facilitySignCenter } from "./town"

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

const abilityNames: Record<RebirthAbility, string> = {
  strength: "力量",
  intelligence: "智力",
  agility: "敏捷",
  spirit: "精神",
  maxHealthPoints: "HP",
  maxManaPoints: "SP",
}

// 祭司瑟蕾娜的台詞：未達與可轉生各一句；轉生完成後那句留到離開；送出失敗說失敗那句
export type PriestessMoment = "completed" | "failed" | null

export const priestessLine = (preview: RebirthPreviewVo, moment: PriestessMoment = null) => {
  if (moment === "completed") return "星光記住你的努力了。從這裡，重新出發吧。"
  if (moment === "failed") return "祈禱被打斷了……稍後再來一次吧。"
  return preview.available
    ? "歡迎回來，旅人。要把這段旅程交給星光嗎？"
    : "星光還沒為你停下腳步。走到 Lv 100，再來找我吧。"
}

// 轉生前結算的報告留給冒險頁時拿掉升級：神殿已經不在那個等級，進冒險頁不再跳升級
export const withoutLevelUp = (report: AdventureOfflineVo): AdventureOfflineVo =>
  AdventureOfflineVo.create({ ...report, events: [...report.events], levelUp: null })

// 「保留」旁 info 鈕打開的紙條：轉生不會動到的東西
export const keptItemLines = [
  "職業・熟練度・奧義",
  "技能等級・裝備・道具",
  "金錢・同伴・密藥能力",
] as const

// 轉生面板的「全部保留」
export const keptItems = [
  "職業",
  "熟練度",
  "奧義",
  "技能等級",
  "裝備",
  "道具",
  "金錢",
  "同伴",
  "密藥能力",
] as const

// 保留比例刻度：左端 Lv 100、右端 Lv 500；標記在 (等級 − 100) ÷ 400，限制在 0～1；已達到的門檻強調。未達時沒有填色與標記
const scaleStart = 100
const scaleEnd = 500

export type RetainScale = {
  readonly figure: string
  readonly marker: number | null
  readonly thresholds: readonly {
    readonly label: string
    readonly position: number
    readonly emphasised: boolean
  }[]
}

const scalePosition = (level: number) =>
  Math.min(1, Math.max(0, (level - scaleStart) / (scaleEnd - scaleStart)))

export const retainScale = (preview: RebirthPreviewVo): RetainScale => ({
  figure: preview.available ? `${preview.retainPercent}%` : "—",
  marker: preview.available ? scalePosition(preview.level) : null,
  thresholds: preview.tiers.map((tier) => ({
    label: `Lv${tier.level} ${tier.percent}%`,
    position: scalePosition(tier.level),
    emphasised: preview.available && preview.level >= tier.level,
  })),
})

export type AbilityRowText = {
  readonly name: string
  readonly current: string
  readonly after: string
  readonly growth: string
  readonly retained: string
}

export const abilityRowTexts = (preview: RebirthPreviewVo): AbilityRowText[] =>
  preview.abilities.map((row) => ({
    name: abilityNames[row.ability],
    current: formatNumber(row.current),
    after: formatNumber(row.after),
    growth: `+${formatNumber(row.growth)}`,
    retained: `+${formatNumber(row.retained)}`,
  }))

// 未達 Lv 100 時取代六列的進度
export const levelProgress = (preview: RebirthPreviewVo) => ({
  text: `Lv ${preview.level} / ${preview.requiredLevel}`,
  ratio: Math.min(1, preview.level / preview.requiredLevel),
})

// 完成彈窗的六個保留量，用轉生回應的數字
export const retainedTexts = (result: RebirthResultVo) =>
  result.retained.map((entry) => ({
    name: abilityNames[entry.ability],
    amount: `+${formatNumber(entry.amount)}`,
  }))

// 轉生後會新失效的裝備（確認彈窗用）：用預覽的轉生後四項當角色自己的能力，照人偶順序；已經失效的不列
export const rebirthInactiveEquipment = <T extends WornEquipment>(
  wearer: Wearer,
  inventory: EquipmentState<T>,
  preview: RebirthPreviewVo,
): readonly T[] => {
  // 轉換層已保證六項齊全；真的少了是程式錯誤，不當 0 算
  const after = (ability: RebirthAbility) => {
    const row = preview.abilities.find((entry) => entry.ability === ability)
    if (row === undefined) throw new Error(`轉生預覽少了 ${ability}`)
    return row.after
  }
  return newlyInactiveEquipment(wearer, inventory, {
    rebirth: {
      baseStats: {
        strength: after("strength"),
        intelligence: after("intelligence"),
        agility: after("agility"),
        spirit: after("spirit"),
      },
    },
  })
}

// 展開圓心＝公會前「神殿」名牌中心（同旅館、商店、鐵舖，不取整）
export const templeRevealOrigin = (stageHeight: number) => facilitySignCenter("temple", stageHeight)

// 轉生演出的等級倒數：progress 0 是轉生前的等級，1 是 Lv 1；先慢後快再慢
export const countdownLevel = (from: number, progress: number) => {
  const at = Math.min(1, Math.max(0, progress))
  return Math.round(1 + (from - 1) * (1 - at * at * (3 - 2 * at)))
}
