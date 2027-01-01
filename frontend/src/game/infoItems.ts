// 資訊頁道具分頁的資料（來自 /api/public/info/items），由 api/infoItemData.ts 轉換
import type {
  ConsumableKind,
  EquipmentRequirement,
  ItemCategory,
  ItemElixir,
  ItemStone,
  RefineRange,
  StatBonus,
} from "./inventory"
import type { SkillDetailRow } from "./skillOverview"

export type ItemAmount = { readonly itemId: string; readonly quantity: number }

export type InfoWeaponSkill = {
  readonly name: string
  readonly level: number
  readonly rate: number
  readonly rows: readonly SkillDetailRow[]
}

// denominator 是掉落機率的分母，1 表示一定掉；stars 是會以這個機率掉的星數，由小到大，每顆星都會時 null
export type MonsterDropSource = {
  readonly monsterId: string
  readonly monsterName: string
  readonly placeName: string
  readonly denominator: number
  readonly stars: readonly number[] | null
}

export type PlaceDropSource = {
  readonly placeName: string
  readonly areaId: string
  readonly areaName: string
  readonly denominator: number
}

export type RecipeSource = {
  readonly id: string
  readonly resultQuantity: number
  readonly successRate: number
  readonly cost: number
  readonly materials: readonly ItemAmount[]
  // 要先完成的任務，不用時 null
  readonly requiredMissionTitle: string | null
}

export type HonourSource = { readonly quantity: number; readonly cost: readonly ItemAmount[] }

// boxes 是開得出它的寶箱的道具 id；unreleasedDrop 是其他來源全空、但沒公開的地區會掉
export type InfoItemSources = {
  readonly shop: { readonly level: number; readonly price: number } | null
  readonly monsterDrops: readonly MonsterDropSource[]
  readonly placeDrops: readonly PlaceDropSource[]
  readonly recipes: readonly RecipeSource[]
  readonly honour: readonly HonourSource[]
  readonly boxes: readonly string[]
  readonly unreleasedDrop: boolean
}

// sellPrice 是商店收購一個的價錢，不收時 null；usedIn 是用它做得出來的道具 id
export type InfoItem = {
  readonly id: string
  readonly name: string
  readonly category: ItemCategory
  readonly sellPrice: number | null
  readonly bonus: StatBonus
  readonly requires: EquipmentRequirement
  readonly holes: number
  readonly refineMax: number
  readonly supplyHealthPoints: number
  readonly supplyManaPoints: number
  readonly consumable: ConsumableKind
  readonly amount: number
  readonly elixir: ItemElixir | null
  readonly stone: ItemStone | null
  readonly refineRanges: readonly RefineRange[]
  readonly eggPlaceName: string | null
  readonly weaponSkill: InfoWeaponSkill | null
  readonly sources: InfoItemSources
  readonly usedIn: readonly string[]
}

// 提到的道具都在這份清單裡
export type InfoItemsVo = readonly InfoItem[]
