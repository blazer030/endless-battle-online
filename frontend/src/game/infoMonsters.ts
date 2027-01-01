// 資訊頁怪物分頁的資料（來自 /api/public/info/monsters），由 api/infoMonsterData.ts 轉換
import type { SkillDetailRow } from "./skillOverview"

export const monsterRarities = ["Common", "Uncommon", "Rare", "Legendary"] as const
export type MonsterRarity = (typeof monsterRarities)[number]

// 大區最多到 5 星
export const monsterStars = [1, 2, 3, 4, 5] as const

export const monsterNumberKeys = [
  "healthPoints",
  "manaPoints",
  "physicalDamage",
  "magicDamage",
  "physicalArmor",
  "magicArmor",
  "strength",
  "intelligence",
  "agility",
  "spirit",
  "experience",
  "money",
] as const
export type MonsterNumbers = Readonly<Record<(typeof monsterNumberKeys)[number], number>>

export type InfoArea = { readonly id: string; readonly name: string }

export type LevelsAtStar = {
  readonly stars: number
  readonly minimumLevel: number
  readonly maximumLevel: number
}

// denominator 是掉落機率的分母，1 表示一定掉；minimumMonsterLevel、maximumMonsterLevel 是 null 的那一端不限怪物等級
export type InfoDrop = {
  readonly itemId: string
  readonly itemName: string
  readonly denominator: number
  readonly minimumMonsterLevel: number | null
  readonly maximumMonsterLevel: number | null
}

// stars 從 1 星起連續，到大區的最高星
export type InfoPlace = {
  readonly id: number
  readonly name: string
  readonly areaId: string
  readonly subPlaces: readonly string[]
  readonly stars: readonly LevelsAtStar[]
  readonly drops: readonly InfoDrop[]
}

export type InfoMonsterSkill = {
  readonly id: string
  readonly name: string
  readonly rate: number
  readonly level: number
  readonly rows: readonly SkillDetailRow[]
}

// minimum、maximum 是等級範圍兩端的數值；drops 是這隻怪在這一星的掉落
export type InfoMonsterStar = LevelsAtStar & {
  readonly minimum: MonsterNumbers
  readonly maximum: MonsterNumbers
  readonly skills: readonly InfoMonsterSkill[]
  readonly drops: readonly InfoDrop[]
}

// subPlaces 空的是整個地點都遇得到；stars 只有遇得到的星數，連續到大區的最高星
export type InfoMonster = {
  readonly id: string
  readonly name: string
  readonly elementName: string
  readonly rarity: MonsterRarity
  readonly placeId: number
  readonly subPlaces: readonly string[]
  readonly stars: readonly InfoMonsterStar[]
}

export type InfoMonstersVo = {
  readonly areas: readonly InfoArea[]
  readonly places: readonly InfoPlace[]
  readonly monsters: readonly InfoMonster[]
}
