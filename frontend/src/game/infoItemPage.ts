// 資訊頁道具分頁要顯示的文字、篩選與順序
import { buffLabel } from "./buffs"
import { formatNumber, formatSigned } from "./format"
import { durationText } from "./honour"
import type { InfoItem, InfoItemsVo, ItemAmount } from "./infoItems"
import type { InfoRow } from "./infoJobPage"
import { chanceText } from "./infoMonsterPage"
import type { ItemRoute, ItemSource } from "./infoPath"
import {
  bonusLabels,
  categoryLabel,
  itemCategoryIds,
  requirementStats,
  type ItemCategory,
  type StatBonus,
} from "./inventory"
import { statLabel } from "./stats"

const NoSource = "目前沒有取得方式"
const Unreleased = "尚未開放的地區"

// 背包把消耗品的分頁叫「道具」；這一頁整頁都是道具，寫清楚是哪一類
export const categoryName = (category: ItemCategory) =>
  category === "Consumable" ? "消耗品" : categoryLabel(category)

export type ItemTag = { readonly name: string; readonly value: string; readonly isNegative?: true }

const bonusTags = (bonus: StatBonus): ItemTag[] =>
  bonusLabels
    .filter(({ key }) => bonus[key] !== 0)
    .map(({ key, label }) => ({
      name: label,
      value: formatSigned(bonus[key]),
      ...(bonus[key] < 0 && { isNegative: true }),
    }))

const rangeValue = (minimum: number, maximum: number) =>
  minimum === maximum ? formatSigned(minimum) : `${formatSigned(minimum)}～${formatNumber(maximum)}`

const rangeTags = (
  rangeOf: (key: keyof StatBonus) => { readonly minimum: number; readonly maximum: number } | null,
): ItemTag[] =>
  bonusLabels.flatMap(({ key, label }) => {
    const range = rangeOf(key)
    return range === null || (range.minimum === 0 && range.maximum === 0)
      ? []
      : [{ name: label, value: rangeValue(range.minimum, range.maximum) }]
  })

const stoneTags = ({ stone }: InfoItem): ItemTag[] => {
  if (stone === null) return []
  const { random, fixed, minimum, maximum } = stone
  if (!random || minimum === null || maximum === null) return bonusTags(fixed)
  return rangeTags((key) => ({ minimum: minimum[key], maximum: maximum[key] }))
}

const consumableTags = (item: InfoItem): ItemTag[] => {
  switch (item.consumable) {
    case "Supply":
      return [
        { name: "回復 HP", amount: item.supplyHealthPoints },
        { name: "回復 SP", amount: item.supplyManaPoints },
      ]
        .filter(({ amount }) => amount > 0)
        .map(({ name, amount }) => ({ name, value: formatNumber(amount) }))
    case "ExperienceCapsule":
      return [{ name: "經驗", value: formatSigned(item.amount) }]
    case "BagExpansion":
      return [{ name: "背包格數", value: formatSigned(item.amount) }]
    case "StoneBox":
      return [{ name: "開出魔石", value: `${item.amount} 顆` }]
    case "RefineBox":
      return [{ name: `開出精鍊石 LV${item.amount}`, value: "1 顆" }]
    case "PetEgg":
      return item.eggPlaceName === null
        ? []
        : [{ name: "孵化", value: `${item.eggPlaceName}的怪物` }]
    case "Elixir":
      return item.elixir === null
        ? []
        : [
            { name: buffLabel(item.elixir.kind), value: `×${item.elixir.multiplier}` },
            { name: "時間", value: durationText(item.elixir.seconds) },
          ]
    case "StatPotion": // 加的能力在 bonus
    case "None":
      return []
  }
}

// 清單與明細共用
export const abilityTags = (item: InfoItem): ItemTag[] => [
  ...bonusTags(item.bonus),
  ...stoneTags(item),
  ...rangeTags((key) => item.refineRanges.find(({ stat }) => stat === key) ?? null),
  ...consumableTags(item),
]

// 明細裡不是標籤的兩列
export const extraRows = ({ holes, refineMax }: InfoItem): InfoRow[] => [
  ...(holes > 0 ? [{ label: "魔石孔", text: String(holes) }] : []),
  ...(refineMax > 0 ? [{ label: "精鍊上限", text: `+${refineMax}` }] : []),
]

export const requirementTags = ({ requires }: InfoItem): ItemTag[] =>
  requirementStats
    .filter((stat) => requires[stat] > 0)
    .map((stat) => ({ name: statLabel(stat), value: formatNumber(requires[stat]) }))

const isObtainedBy = ({ sources }: InfoItem, source: ItemSource | null) => {
  switch (source) {
    case null:
      return true
    case "shop":
      return sources.shop !== null
    case "drop":
      return sources.monsterDrops.length > 0 || sources.placeDrops.length > 0
    case "recipe":
      return sources.recipes.length > 0
    case "honour":
      return sources.honour.length > 0
  }
}

export const sourceName = (source: ItemSource) =>
  ({ shop: "商店", drop: "掉落", recipe: "配方", honour: "勳章所" })[source]

// 沒有能力的道具，名稱下面寫怎麼拿
export const sourceLine = (item: InfoItem) => {
  const ways = [
    ...(["shop", "drop", "recipe", "honour"] as const)
      .filter((source) => isObtainedBy(item, source))
      .map(sourceName),
    ...(item.sources.boxes.length > 0 ? ["寶箱"] : []),
  ]
  if (ways.length > 0) return ways.join("、")
  return item.sources.unreleasedDrop ? Unreleased : NoSource
}

export const headLine = ({ category, sellPrice }: InfoItem) =>
  sellPrice === null
    ? categoryName(category)
    : `${categoryName(category)}\u3000賣出 ${formatNumber(sellPrice)} 金錢`

// 有搜尋文字時不看分類
export const listedItems = (
  items: InfoItemsVo,
  { category, source }: ItemRoute,
  search: string,
): InfoItem[] => {
  const text = search.trim()
  return items.filter(
    (item) =>
      isObtainedBy(item, source) &&
      (text === "" ? item.category === (category ?? "Weapon") : item.name.includes(text)),
  )
}

export const itemCounts = (
  items: InfoItemsVo,
  source: ItemSource | null,
): Readonly<Record<ItemCategory, number>> => {
  const counts = Object.fromEntries(itemCategoryIds.map((id) => [id, 0])) as Record<
    ItemCategory,
    number
  >
  for (const item of items) if (isObtainedBy(item, source)) counts[item.category] += 1
  return counts
}

// item、monster 點了開牠的明細，place 點了到那個大區
export type SourceRow =
  | {
      readonly kind: "item"
      readonly id: string
      readonly name: string
      readonly note?: string
      readonly value?: string
    }
  | {
      readonly kind: "monster"
      readonly id: string
      readonly name: string
      readonly note: string
      readonly value: string
    }
  | {
      readonly kind: "place"
      readonly areaId: string
      readonly name: string
      readonly note: string
      readonly value: string
    }
  | { readonly kind: "text"; readonly name: string; readonly value?: string }

export type SourceGroup = {
  readonly title: string
  readonly rows: readonly SourceRow[]
  // 寫在那幾列下面的一行
  readonly note?: string
}

type ItemsById = ReadonlyMap<string, InfoItem>

const heading = (...parts: string[]) => parts.join("\u3000")
const perTime = (quantity: number) => (quantity > 1 ? [`一次 ${formatNumber(quantity)} 個`] : [])

const starsText = (stars: readonly number[]) => {
  const [first, last] = [stars[0], stars[stars.length - 1]]
  const isRun = stars.length > 1 && last - first === stars.length - 1
  return `${isRun ? `${first}～${last}` : stars.join("、")} 星`
}

export const itemRow = (id: string, items: ItemsById): SourceRow => ({
  kind: "item",
  id,
  name: items.get(id)?.name ?? id,
})

const amountRow = ({ itemId, quantity }: ItemAmount, items: ItemsById) => ({
  ...itemRow(itemId, items),
  value: `× ${formatNumber(quantity)}`,
})

const materialRow = (material: ItemAmount, items: ItemsById): SourceRow => {
  const item = items.get(material.itemId)
  return {
    ...amountRow(material, items),
    ...(item !== undefined && sourceLine(item) === NoSource && { note: NoSource }),
  }
}

// 空的就是目前沒有取得方式
export const sourceGroups = ({ sources }: InfoItem, items: ItemsById): SourceGroup[] => {
  const { shop, monsterDrops, placeDrops, recipes, honour, boxes, unreleasedDrop } = sources
  const groups: (SourceGroup | false)[] = [
    shop !== null && {
      title: "商店",
      rows: [{ kind: "text", name: `Lv ${shop.level}`, value: `${formatNumber(shop.price)} 金錢` }],
    },
    monsterDrops.length > 0 && {
      title: "怪物掉落",
      rows: monsterDrops.map(({ monsterId, monsterName, placeName, denominator, stars }) => ({
        kind: "monster",
        id: monsterId,
        name: monsterName,
        note: stars === null ? placeName : heading(placeName, starsText(stars)),
        value: chanceText(denominator),
      })),
    },
    placeDrops.length > 0 && {
      title: "地點掉落",
      rows: placeDrops.map(({ placeName, areaId, areaName, denominator }) => ({
        kind: "place",
        areaId,
        name: placeName,
        note: areaName,
        value: chanceText(denominator),
      })),
    },
    ...recipes.map(({ resultQuantity, successRate, cost, materials, requiredMissionTitle }) => ({
      title: heading(
        "配方",
        `成功率 ${successRate}%`,
        `${formatNumber(cost)} 金錢`,
        ...perTime(resultQuantity),
      ),
      rows: materials.map((material) => materialRow(material, items)),
      ...(requiredMissionTitle !== null && { note: `需先完成任務「${requiredMissionTitle}」` }),
    })),
    ...honour.map(({ quantity, cost }) => ({
      title: heading("勳章所", ...perTime(quantity)),
      rows: cost.map((amount) => amountRow(amount, items)),
    })),
    boxes.length > 0 && { title: "寶箱", rows: boxes.map((id) => itemRow(id, items)) },
    unreleasedDrop && { title: "掉落", rows: [{ kind: "text", name: Unreleased }] },
  ]
  return groups.filter((group) => group !== false)
}

// 把網址對上資料：不認得的道具拿掉；開著道具又沒有分類時補上它的分類
// isOverItemList：明細開在道具清單上面，補的是那個清單的分類
export const resolveItemRoute = (
  items: InfoItemsVo,
  route: ItemRoute,
  isOverItemList: boolean,
): ItemRoute => {
  const item = items.find(({ id }) => id === route.itemId)
  if (item === undefined) return { ...route, itemId: null }
  return { ...route, category: route.category ?? (isOverItemList ? "Weapon" : item.category) }
}
