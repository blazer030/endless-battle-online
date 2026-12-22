import { parseNullableNumber, parseNumber, parseObject, parseString } from "./parse"

// 怪物與地點共用的一筆掉落；遇到時的怪物等級在兩個等級之間才會掉，null 那一端不限
export type DropVo = {
  readonly itemId: string
  readonly dropRarity: number
  readonly minimumMonsterLevel: number | null
  readonly maximumMonsterLevel: number | null
}

export type DropFormValues = { -readonly [Key in keyof DropVo]: DropVo[Key] }

export const parseDrop = (value: unknown, path: string): DropVo => {
  const drop = parseObject(value, path)
  return {
    itemId: parseString(drop.itemId, `${path}.itemId`),
    dropRarity: parseNumber(drop.dropRarity, `${path}.dropRarity`),
    minimumMonsterLevel: parseNullableNumber(
      drop.minimumMonsterLevel,
      `${path}.minimumMonsterLevel`,
    ),
    maximumMonsterLevel: parseNullableNumber(
      drop.maximumMonsterLevel,
      `${path}.maximumMonsterLevel`,
    ),
  }
}
