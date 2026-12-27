// 資訊頁怪物分頁要顯示的文字與順序
import { formatNumber } from "./format"
import {
  monsterNumberKeys,
  type InfoMonster,
  type InfoMonsterDrop,
  type InfoMonsterStar,
  type InfoMonstersVo,
  type InfoPlace,
  type LevelsAtStar,
  type MonsterNumbers,
} from "./infoMonsters"
import type { InfoRow } from "./infoJobPage"
import type { MonsterRoute } from "./infoPath"

const rangeText = (minimum: number, maximum: number) =>
  minimum === maximum ? formatNumber(minimum) : `${formatNumber(minimum)}～${formatNumber(maximum)}`

export const levelText = ({ minimumLevel, maximumLevel }: LevelsAtStar) =>
  `Lv ${rangeText(minimumLevel, maximumLevel)}`

export const elementText = ({ elementName }: InfoMonster) => `${elementName}屬性`

export const isRare = ({ rarity }: InfoMonster) => rarity === "Rare"

export type MonsterCardView = {
  readonly id: string
  readonly name: string
  readonly levels: string
  readonly element: string
  readonly isRare: boolean
}

export type PlaceBlock = {
  readonly id: number
  readonly name: string
  readonly levels: string
  readonly subPlaces: string
  readonly monsters: readonly MonsterCardView[]
}

type ListFilter = { readonly areaId: string; readonly search: string; readonly stars: number }

// 有搜尋文字時不看大區；沒有怪物可列的地點不出現
export const placeBlocks = (
  { places, monsters }: InfoMonstersVo,
  { areaId, search, stars }: ListFilter,
): PlaceBlock[] => {
  const text = search.trim()
  return places
    .filter((place) => text !== "" || place.areaId === areaId)
    .map((place) => ({
      id: place.id,
      name: place.name,
      levels: levelText(place.stars[stars - 1]),
      subPlaces: place.subPlaces.join("、"),
      monsters: monsters
        .filter((monster) => monster.placeId === place.id && monster.name.includes(text))
        .map((monster) => ({
          id: monster.id,
          name: monster.name,
          levels: levelText(monster.stars[stars - 1]),
          element: elementText(monster),
          isRare: isRare(monster),
        })),
    }))
    .filter((block) => block.monsters.length > 0)
}

const numberLabels: Record<keyof MonsterNumbers, string> = {
  healthPoints: "HP",
  manaPoints: "SP",
  physicalDamage: "物理傷害",
  magicDamage: "魔法傷害",
  physicalArmor: "物理護甲",
  magicArmor: "魔法護甲",
  strength: "力量",
  intelligence: "智力",
  agility: "敏捷",
  spirit: "精神",
  experience: "經驗",
  money: "金錢",
}

export const monsterStatRows = ({ minimum, maximum }: InfoMonsterStar): InfoRow[] =>
  monsterNumberKeys.map((key) => ({
    label: numberLabels[key],
    text: rangeText(minimum[key], maximum[key]),
  }))

export const placeLine = ({ subPlaces }: InfoMonster, { name }: InfoPlace) =>
  subPlaces.length === 0 ? name : `${name}\u3000${subPlaces.join("、")}`

export const skillEntries = ({ skills }: InfoMonsterStar) =>
  skills.map(({ id, name, rate, rows }) => ({
    id,
    name,
    rate: `發動率 ${rate}%`,
    effects: rows.filter(({ kind }) => kind === "Effect").map(({ text }) => text),
  }))

// 1% 以上寫到小數一位，不到 1% 留兩位有效數字
export const chanceText = (denominator: number) => {
  const percent = 100 / denominator
  return `${percent >= 1 ? percent.toFixed(1).replace(/\.0$/, "") : percent.toPrecision(2)}%`
}

const isWithinReach = (
  { minimumMonsterLevel, maximumMonsterLevel }: InfoMonsterDrop,
  { minimumLevel, maximumLevel }: LevelsAtStar,
) =>
  maximumLevel >= (minimumMonsterLevel ?? -Infinity) &&
  minimumLevel <= (maximumMonsterLevel ?? Infinity)

export type DropRow = {
  readonly itemId: string
  readonly name: string
  readonly chance: string
}

// 怪物自己的與地點的合在一起，機率高的在前；機率相同時怪物自己的在前
export const dropRows = (
  monster: InfoMonster,
  place: InfoPlace,
  star: InfoMonsterStar,
): DropRow[] =>
  [...monster.drops.filter((drop) => isWithinReach(drop, star)), ...place.drops]
    .sort((left, right) => left.denominator - right.denominator)
    .map(({ itemId, itemName, denominator }) => ({
      itemId,
      name: itemName,
      chance: chanceText(denominator),
    }))

// 把網址對上資料：不認得的大區與怪物拿掉、第一個大區不寫，直接開著怪物又沒有大區時補上牠的大區
// isListKept：明細下面已經有清單，不為了這隻怪物換掉它
export const resolveMonsterRoute = (
  { areas, places, monsters }: InfoMonstersVo,
  route: MonsterRoute,
  isListKept: boolean,
): MonsterRoute => {
  const monster = monsters.find(({ id }) => id === route.monsterId)
  const nonDefault = (areaId: string | null | undefined) =>
    areas.slice(1).find(({ id }) => id === areaId)?.id ?? null
  const ownArea = places.find(({ id }) => id === monster?.placeId)?.areaId
  return {
    ...route,
    monsterId: monster?.id ?? null,
    area: nonDefault(route.area) ?? (isListKept ? null : nonDefault(ownArea)),
  }
}
