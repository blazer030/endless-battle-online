import { bagItems, isEquipment } from "./inventory"
import type {
  EquipmentRequirement,
  InventoryItem,
  InventoryVo,
  ItemCategory,
  ItemStone,
  RefineRange,
  StatBonus,
} from "./inventory"

// 鐵舖的回應（來自 /api/forge/...），由 api/forgeData.ts 轉換；inventory 是操作後的背包
type ForgeResultVoParams = { success: boolean; inventory: InventoryVo }

export class ForgeResultVo {
  readonly success: boolean
  readonly inventory: InventoryVo

  private constructor(params: ForgeResultVoParams) {
    this.success = params.success
    this.inventory = params.inventory
  }

  static create(params: ForgeResultVoParams): ForgeResultVo {
    return new ForgeResultVo(params)
  }
}

// recovered 表示拆下的魔石回到背包
type UnsocketVoParams = { success: boolean; recovered: boolean; inventory: InventoryVo }

export class UnsocketVo {
  readonly success: boolean
  readonly recovered: boolean
  readonly inventory: InventoryVo

  private constructor(params: UnsocketVoParams) {
    this.success = params.success
    this.recovered = params.recovered
    this.inventory = params.inventory
  }

  static create(params: UnsocketVoParams): UnsocketVo {
    return new UnsocketVo(params)
  }
}

// 會掉的地點；subPlace 是地點內的第幾個小地區，整個地點都掉或沒有小地區時 null
export type DropPlace = {
  readonly placeId: number
  readonly placeName: string
  readonly areaId: string
  readonly subPlace: number | null
  readonly recommendedMinimum: number
}

// 一件道具的取得方式；商店的 level 是哪一家（1～6）
export type ItemSources = {
  readonly drops: readonly DropPlace[]
  readonly shop: { readonly level: number; readonly price: number } | null
  readonly honour: { readonly exchangeId: string } | null
  readonly recipeId: string | null
  // 做得出它的配方，照 API 的順序
  readonly recipeIds: readonly string[]
  // 開得出它的精鍊寶盒；honour 是換得到寶盒的那筆兌換
  readonly boxes: readonly BoxSource[]
}

export type BoxSource = {
  readonly itemId: string
  readonly name: string
  readonly honour: { readonly exchangeId: string } | null
}

export type RecipeMaterial = {
  readonly itemId: string
  readonly name: string
  readonly quantity: number
  readonly sources: ItemSources
}

// 成品未精鍊、未鑲嵌時的樣子；stone 只有魔石、refine 只有精鍊石才有值
export type RecipeResult = {
  readonly bonus: StatBonus
  readonly requires: EquipmentRequirement
  readonly holes: number
  readonly refineMax: number
  readonly stone: ItemStone | null
  readonly refine: {
    readonly level: number
    readonly kind: number
    readonly refineRanges: readonly RefineRange[]
  } | null
}

// 精鍊石總覽的一顆；kind 相同、level 差 1 的兩種可以用同類合成升上去
export type RefineStoneSource = {
  readonly itemId: string
  readonly name: string
  readonly level: number
  readonly kind: number
  readonly refineRanges: readonly RefineRange[]
  readonly drops: readonly DropPlace[]
  readonly sources: ItemSources
}

// 需要先完成的任務；completed 為 false 時不能合成
export type RecipeRequiredMission = {
  readonly id: string
  readonly title: string
  readonly completed: boolean
}

type RecipeVoParams = {
  id: string
  resultItemId: string
  resultName: string
  resultCategory: ItemCategory
  resultQuantity: number
  materials: readonly RecipeMaterial[]
  result: RecipeResult
  successRate: number
  costPerAttempt: number
  requiredMission: RecipeRequiredMission | null
}

export class RecipeVo {
  readonly id: string
  readonly resultItemId: string
  readonly resultName: string
  readonly resultCategory: ItemCategory
  readonly resultQuantity: number
  readonly materials: readonly RecipeMaterial[]
  readonly result: RecipeResult
  readonly successRate: number
  readonly costPerAttempt: number
  readonly requiredMission: RecipeRequiredMission | null

  private constructor(params: RecipeVoParams) {
    this.id = params.id
    this.resultItemId = params.resultItemId
    this.resultName = params.resultName
    this.resultCategory = params.resultCategory
    this.resultQuantity = params.resultQuantity
    this.materials = params.materials
    this.result = params.result
    this.successRate = params.successRate
    this.costPerAttempt = params.costPerAttempt
    this.requiredMission = params.requiredMission
  }

  static create(params: RecipeVoParams): RecipeVo {
    return new RecipeVo(params)
  }
}

// 異類合成擲出的精鍊石，依道具合併計數
export type ObtainedItemVo = {
  readonly itemId: string
  readonly name: string
  readonly quantity: number
}

type MergeCrossVoParams = {
  obtained: readonly ObtainedItemVo[]
  inventory: InventoryVo
}

export class MergeCrossVo {
  readonly obtained: readonly ObtainedItemVo[]
  readonly inventory: InventoryVo

  private constructor(params: MergeCrossVoParams) {
    this.obtained = params.obtained
    this.inventory = params.inventory
  }

  static create(params: MergeCrossVoParams): MergeCrossVo {
    return new MergeCrossVo(params)
  }
}

type SynthesisVoParams = {
  successes: number
  attempts: number
  cost: number
  inventory: InventoryVo
}

export class SynthesisVo {
  readonly successes: number
  readonly attempts: number
  readonly cost: number
  readonly inventory: InventoryVo

  private constructor(params: SynthesisVoParams) {
    this.successes = params.successes
    this.attempts = params.attempts
    this.cost = params.cost
    this.inventory = params.inventory
  }

  static create(params: SynthesisVoParams): SynthesisVo {
    return new SynthesisVo(params)
  }
}

// 與後端 Socket／StoneMerge／Synthesis 的常數一致
export const MaxHoles = 4
export const DrillSuccessPercent = 8
export const MaxRefineStoneLevel = 10
export const MaxSynthesisAttempts = 99

// 鍛造對象：先列裝備欄（補給欄除外），再列背包裡的裝備
export const forgeTargets = (inventory: InventoryVo): InventoryItem[] => [
  ...inventory.equipment.filter(({ item }) => isEquipment(item.category)).map(({ item }) => item),
  ...bagItems(inventory).filter((item) => isEquipment(item.category)),
]

export const countInBag = (inventory: InventoryVo, itemId: string) =>
  bagItems(inventory)
    .filter((item) => item.itemId === itemId)
    .reduce((total, item) => total + item.quantity, 0)
