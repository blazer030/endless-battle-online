// 資訊頁怪物分頁要顯示的文字與順序
import { formatNumber } from "./format"
import {
  monsterNumberKeys,
  type InfoDrop,
  type InfoMonster,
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

const starsMark = (entries: readonly LevelsAtStar[], selected: number) => {
  const [lowest, highest] = [entries[0].stars, entries[entries.length - 1].stars]
  return lowest > selected ? `${lowest} 星起` : `${rangeText(lowest, highest)} 星`
}

export type MonsterCardView = {
  readonly id: string
  readonly name: string
  readonly levels: string
  readonly element: string
  readonly isRare: boolean
  // 卡片顯示、點開時用的星數
  readonly stars: number
  // 選的星數遇不到牠時，牠在哪些星數
  readonly starsMark: string | null
}

const toCard = (
  monster: InfoMonster,
  star: InfoMonsterStar,
  selected: number,
): MonsterCardView => ({
  id: monster.id,
  name: monster.name,
  levels: levelText(star),
  element: elementText(monster),
  isRare: isRare(monster),
  stars: star.stars,
  starsMark: star.stars === selected ? null : starsMark(monster.stars, selected),
})

export type PlaceBlock = {
  readonly id: number
  readonly name: string
  readonly levels: string
  readonly subPlaces: string
  readonly monsters: readonly MonsterCardView[]
}

type ListFilter = { readonly areaId: string; readonly search: string; readonly stars: number }

export const starEntry = <Entry extends LevelsAtStar>(entries: readonly Entry[], stars: number) =>
  entries.find((entry) => entry.stars === stars)

const areaStarLevels = ({ places }: InfoMonstersVo, areaId: string | undefined) =>
  places.find((place) => place.areaId === areaId)?.stars.map(({ stars }) => stars) ?? [1]

// 可以選的星數：大區有的級數；有搜尋文字時不看大區，到最多級的那個大區為止
export const starLevels = (data: InfoMonstersVo, areaId: string, search: string) =>
  search.trim() === ""
    ? areaStarLevels(data, areaId)
    : data.areas
        .map(({ id }) => areaStarLevels(data, id))
        .reduce((most, levels) => (levels.length > most.length ? levels : most), [1])

// 那個星數遇不到的怪物不列，沒有怪物可列的地點不出現；有搜尋文字時不看大區，
// 名稱相符的都列，那個星數沒有的怪物與地點改用自己最低的星數
export const placeBlocks = (
  { places, monsters }: InfoMonstersVo,
  { areaId, search, stars }: ListFilter,
): PlaceBlock[] => {
  const text = search.trim()
  const entryAt = <Entry extends LevelsAtStar>(entries: readonly Entry[]) =>
    starEntry(entries, stars) ?? (text === "" ? undefined : entries[0])
  return places
    .filter((place) => text !== "" || place.areaId === areaId)
    .flatMap((place) => {
      const placeLevels = entryAt(place.stars)
      if (placeLevels === undefined) return []
      const cards = monsters
        .filter((monster) => monster.placeId === place.id && monster.name.includes(text))
        .flatMap((monster) => {
          const star = entryAt(monster.stars)
          return star === undefined ? [] : [toCard(monster, star, stars)]
        })
      return [
        {
          id: place.id,
          name: place.name,
          levels: levelText(placeLevels),
          subPlaces: place.subPlaces.join("、"),
          monsters: cards,
        },
      ]
    })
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
  { minimumMonsterLevel, maximumMonsterLevel }: InfoDrop,
  { minimumLevel, maximumLevel }: LevelsAtStar,
) =>
  maximumLevel >= (minimumMonsterLevel ?? -Infinity) &&
  minimumLevel <= (maximumMonsterLevel ?? Infinity)

export type DropRow = {
  readonly itemId: string
  readonly name: string
  readonly chance: string
}

// 怪物自己的與地點的合在一起、只留這個星數的等級掉得到的，機率高的在前；機率相同時怪物自己的在前
export const dropRows = (
  monster: InfoMonster,
  place: InfoPlace,
  star: InfoMonsterStar,
): DropRow[] =>
  [...monster.drops, ...place.drops]
    .filter((drop) => isWithinReach(drop, star))
    .sort((left, right) => left.denominator - right.denominator)
    .map(({ itemId, itemName, denominator }) => ({
      itemId,
      name: itemName,
      chance: chanceText(denominator),
    }))

// 把網址對上資料：不認得的大區與怪物拿掉；清單的第一個大區不寫，開著怪物時一定有大區，沒有就補上牠的
// 星數不是大區有的就回到 1 星；開著怪物時看牠遇得到的星數，遇不到就換成牠的最低星數
// isOverMonsterList：明細開在怪物清單上面，補的是那個清單的大區
export const resolveMonsterRoute = (
  data: InfoMonstersVo,
  route: MonsterRoute,
  isOverMonsterList: boolean,
): MonsterRoute => {
  const { areas, places, monsters } = data
  const monster = monsters.find(({ id }) => id === route.monsterId)
  const firstArea = areas[0]?.id
  const known = areas.find(({ id }) => id === route.area)?.id
  const ownArea = places.find(({ id }) => id === monster?.placeId)?.areaId
  const area = known ?? (isOverMonsterList ? firstArea : (ownArea ?? firstArea))
  const levels = monster?.stars.map(({ stars }) => stars) ?? areaStarLevels(data, area)
  return {
    ...route,
    monsterId: monster?.id ?? null,
    area: monster === undefined && area === firstArea ? null : (area ?? null),
    stars: levels.includes(route.stars) ? route.stars : levels[0],
  }
}
